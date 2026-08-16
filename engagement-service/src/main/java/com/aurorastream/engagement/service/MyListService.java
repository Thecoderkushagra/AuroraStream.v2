package com.aurorastream.engagement.service;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.engagement.client.VideoServiceClient;
import com.aurorastream.engagement.client.VideoSummaryResponse;
import com.aurorastream.engagement.dto.response.EnrichedMyListResponse;
import com.aurorastream.engagement.dto.response.MyListToggleResponse;
import com.aurorastream.engagement.entity.MyList;
import com.aurorastream.engagement.repository.MyListRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Service managing user MyList bookmarking and OpenFeign batch video metadata resolution.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MyListService {

    private final MyListRepository myListRepository;
    private final VideoServiceClient videoServiceClient;

    @Transactional
    public MyListToggleResponse toggleMyList(UUID userId, UUID videoId) {
        Optional<MyList> existingOpt = myListRepository.findByUserIdAndVideoId(userId, videoId);

        if (existingOpt.isPresent()) {
            myListRepository.delete(existingOpt.get());
            log.info("Removed video={} from MyList for user={}", videoId, userId);
            return new MyListToggleResponse(videoId, false);
        } else {
            MyList item = MyList.builder()
                    .userId(userId)
                    .videoId(videoId)
                    .build();
            myListRepository.save(item);
            log.info("Added video={} to MyList for user={}", videoId, userId);
            return new MyListToggleResponse(videoId, true);
        }
    }

    @Transactional(readOnly = true)
    public Page<EnrichedMyListResponse> getUserMyList(UUID userId, Pageable pageable) {
        Page<MyList> listPage = myListRepository.findByUserId(userId, pageable);
        if (listPage.isEmpty()) {
            return Page.empty(pageable);
        }

        List<UUID> videoIds = listPage.getContent().stream()
                .map(MyList::getVideoId)
                .distinct()
                .toList();

        Map<UUID, VideoSummaryResponse> videoMap = fetchVideosBatch(videoIds);

        List<EnrichedMyListResponse> enrichedList = listPage.getContent().stream()
                .map(item -> {
                    VideoSummaryResponse video = videoMap.get(item.getVideoId());
                    if (video == null) {
                        video = new VideoSummaryResponse(
                                item.getVideoId(),
                                null,
                                "Video Unavailable",
                                "General",
                                java.util.Collections.emptyList(),
                                0,
                                null,
                                null,
                                null
                        );
                    }
                    return new EnrichedMyListResponse(
                            item.getId(),
                            item.getVideoId(),
                            item.getCreatedAt(),
                            video
                    );
                })
                .toList();

        return new PageImpl<>(enrichedList, pageable, listPage.getTotalElements());
    }

    private Map<UUID, VideoSummaryResponse> fetchVideosBatch(List<UUID> videoIds) {
        try {
            ApiResponse<Map<UUID, VideoSummaryResponse>> response = videoServiceClient.getVideosBatch(videoIds);
            if (response != null && response.data() != null) {
                return response.data();
            }
        } catch (Exception ex) {
            log.warn("Failed to fetch batch video metadata via OpenFeign: {}", ex.getMessage());
        }
        return Collections.emptyMap();
    }
}
