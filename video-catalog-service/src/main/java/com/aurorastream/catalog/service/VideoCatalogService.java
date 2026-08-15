package com.aurorastream.catalog.service;

import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;
import com.aurorastream.catalog.repository.VideoRepository;
import com.aurorastream.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Public video discovery and catalog query service.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoCatalogService {

    private final VideoRepository videoRepository;

    @Transactional(readOnly = true)
    public VideoResponse getVideoById(UUID videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));

        return StudioVideoService.mapToResponse(video);
    }

    @Transactional(readOnly = true)
    public Page<VideoResponse> getVideosByChannel(UUID channelId, Pageable pageable) {
        Page<Video> page = videoRepository.findByChannelId(channelId, pageable);
        return page.map(StudioVideoService::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<VideoResponse> getPublicFeed(Pageable pageable) {
        Page<Video> page = videoRepository.findByStatusAndVisibility(
                VideoStatus.READY,
                VideoVisibility.PUBLIC,
                pageable
        );
        return page.map(StudioVideoService::mapToResponse);
    }
}
