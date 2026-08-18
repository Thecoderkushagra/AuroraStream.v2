package com.aurorastream.catalog.service;

import com.aurorastream.catalog.client.ChannelServiceClient;
import com.aurorastream.catalog.client.ChannelSummaryResponse;
import com.aurorastream.catalog.dto.response.EnrichedVideoResponse;
import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;
import com.aurorastream.catalog.repository.VideoRepository;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aurorastream.catalog.dto.response.VideoSummaryResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Public video discovery and catalog query service with high-performance OpenFeign batch channel enrichment.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoCatalogService {

    private final VideoRepository videoRepository;
    private final ChannelServiceClient channelServiceClient;

    @Transactional(readOnly = true)
    public EnrichedVideoResponse getEnrichedVideoById(UUID videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));

        Map<UUID, ChannelSummaryResponse> channelMap = fetchChannelsBatch(List.of(video.getChannelId()));
        return mapToEnrichedResponse(video, channelMap);
    }

    @Transactional(readOnly = true)
    public Page<EnrichedVideoResponse> getEnrichedVideosByChannel(UUID channelId, Pageable pageable) {
        Page<Video> videoPage = videoRepository.findByChannelId(channelId, pageable);
        if (videoPage.isEmpty()) {
            return Page.empty(pageable);
        }

        Map<UUID, ChannelSummaryResponse> channelMap = fetchChannelsBatch(List.of(channelId));
        List<EnrichedVideoResponse> enrichedList = videoPage.getContent().stream()
                .map(video -> mapToEnrichedResponse(video, channelMap))
                .toList();

        return new PageImpl<>(enrichedList, pageable, videoPage.getTotalElements());
    }

    @Transactional(readOnly = true)
    public Page<EnrichedVideoResponse> getEnrichedPublicCatalog(Pageable pageable) {
        return getEnrichedPublicCatalog(null, pageable);
    }

    @Transactional(readOnly = true)
    public Page<EnrichedVideoResponse> getEnrichedPublicCatalog(String category, Pageable pageable) {
        Page<Video> videoPage;
        if (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category.trim())) {
            videoPage = videoRepository.findByStatusAndVisibilityAndCategoryIgnoreCase(
                    VideoStatus.READY,
                    VideoVisibility.PUBLIC,
                    category.trim(),
                    pageable
            );
        } else {
            videoPage = videoRepository.findByStatusAndVisibility(
                    VideoStatus.READY,
                    VideoVisibility.PUBLIC,
                    pageable
            );
        }

        if (videoPage.isEmpty()) {
            return Page.empty(pageable);
        }

        List<UUID> distinctChannelIds = videoPage.getContent().stream()
                .map(Video::getChannelId)
                .distinct()
                .toList();

        Map<UUID, ChannelSummaryResponse> channelMap = fetchChannelsBatch(distinctChannelIds);

        List<EnrichedVideoResponse> enrichedList = videoPage.getContent().stream()
                .map(video -> mapToEnrichedResponse(video, channelMap))
                .toList();

        return new PageImpl<>(enrichedList, pageable, videoPage.getTotalElements());
    }

    @Transactional(readOnly = true)
    public VideoResponse getVideoById(UUID videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));

        return StudioVideoService.mapToResponse(video);
    }

    @Transactional(readOnly = true)
    public Map<UUID, VideoSummaryResponse> getVideosBatch(List<UUID> videoIds) {
        if (videoIds == null || videoIds.isEmpty()) {
            return Collections.emptyMap();
        }

        List<Video> videos = videoRepository.findAllById(videoIds);
        return videos.stream()
                .collect(Collectors.toMap(
                        Video::getId,
                        video -> new VideoSummaryResponse(
                                video.getId(),
                                video.getChannelId(),
                                video.getTitle(),
                                video.getCategory(),
                                video.getTags(),
                                video.getDurationSeconds(),
                                video.getThumbnailUrl(),
                                video.getHlsMasterUrl(),
                                video.getStatus()
                        ),
                        (existing, replacement) -> existing
                ));
    }

    @Transactional(readOnly = true)
    public Page<VideoResponse> getVideosByChannel(UUID channelId, Pageable pageable) {
        Page<Video> page = videoRepository.findByChannelId(channelId, pageable);
        return page.map(StudioVideoService::mapToResponse);
    }

    @Transactional
    public long recordView(UUID videoId) {
        videoRepository.incrementViewCount(videoId);
        return videoRepository.findById(videoId)
                .map(Video::getViewCount)
                .orElse(0L);
    }

    @Transactional
    public long adjustLikeCount(UUID videoId, boolean increment) {
        if (increment) {
            videoRepository.incrementLikeCount(videoId);
        } else {
            videoRepository.decrementLikeCount(videoId);
        }
        return videoRepository.findById(videoId)
                .map(Video::getLikeCount)
                .orElse(0L);
    }

    private Map<UUID, ChannelSummaryResponse> fetchChannelsBatch(List<UUID> channelIds) {
        try {
            ApiResponse<Map<UUID, ChannelSummaryResponse>> response = channelServiceClient.getChannelsBatch(channelIds);
            if (response != null && response.data() != null) {
                return response.data();
            }
        } catch (Exception ex) {
            log.warn("Failed to fetch batch channel metadata via OpenFeign: {}", ex.getMessage());
        }
        return Collections.emptyMap();
    }

    private EnrichedVideoResponse mapToEnrichedResponse(Video video, Map<UUID, ChannelSummaryResponse> channelMap) {
        ChannelSummaryResponse channel = channelMap.get(video.getChannelId());
        if (channel == null) {
            channel = new ChannelSummaryResponse(
                    video.getChannelId(),
                    null,
                    "unknown_channel",
                    "Channel Unavailable",
                    null,
                    0L
            );
        }

        String hlsUrl = video.getHlsMasterUrl();
        if (hlsUrl != null && !hlsUrl.isBlank() && !hlsUrl.startsWith("http://") && !hlsUrl.startsWith("https://")) {
            String cleanPath = hlsUrl.startsWith("/") ? hlsUrl.substring(1) : hlsUrl;
            hlsUrl = "http://localhost:9000/aurora-hls-streams/" + cleanPath;
        }

        return new EnrichedVideoResponse(
                video.getId(),
                video.getTitle(),
                video.getDescription(),
                video.getCategory(),
                video.getTags() != null ? new ArrayList<>(video.getTags()) : new ArrayList<>(),
                video.getVisibility(),
                video.getStatus(),
                video.getDurationSeconds(),
                hlsUrl,
                video.getThumbnailUrl(),
                video.getViewCount(),
                video.getLikeCount(),
                video.getCreatedAt(),
                channel
        );
    }
}
