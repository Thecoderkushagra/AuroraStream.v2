package com.aurorastream.engagement.service;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.engagement.client.VideoServiceClient;
import com.aurorastream.engagement.client.VideoSummaryResponse;
import com.aurorastream.engagement.dto.response.EnrichedWatchHistoryResponse;
import com.aurorastream.engagement.entity.WatchHistoryArchive;
import com.aurorastream.engagement.repository.WatchHistoryArchiveRepository;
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
import java.util.UUID;

/**
 * Service managing user watch history retrieval and OpenFeign batch video metadata enrichment.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WatchHistoryService {

    private final WatchHistoryArchiveRepository watchHistoryArchiveRepository;
    private final VideoServiceClient videoServiceClient;

    @Transactional(readOnly = true)
    public Page<EnrichedWatchHistoryResponse> getUserWatchHistory(UUID userId, Pageable pageable) {
        Page<WatchHistoryArchive> historyPage = watchHistoryArchiveRepository.findByUserId(userId, pageable);
        if (historyPage.isEmpty()) {
            return Page.empty(pageable);
        }

        List<UUID> videoIds = historyPage.getContent().stream()
                .map(WatchHistoryArchive::getVideoId)
                .distinct()
                .toList();

        Map<UUID, VideoSummaryResponse> videoMap = fetchVideosBatch(videoIds);

        List<EnrichedWatchHistoryResponse> enrichedList = historyPage.getContent().stream()
                .map(archive -> {
                    VideoSummaryResponse video = videoMap.get(archive.getVideoId());
                    if (video == null) {
                        video = new VideoSummaryResponse(
                                archive.getVideoId(),
                                null,
                                "Video Unavailable",
                                "General",
                                java.util.Collections.emptyList(),
                                archive.getDurationSeconds(),
                                null,
                                null,
                                null
                        );
                    }
                    return new EnrichedWatchHistoryResponse(
                            archive.getId(),
                            archive.getVideoId(),
                            archive.getLastPositionSeconds(),
                            archive.getDurationSeconds(),
                            archive.getCompleted(),
                            archive.getUpdatedAt(),
                            video
                    );
                })
                .toList();

        return new PageImpl<>(enrichedList, pageable, historyPage.getTotalElements());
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
