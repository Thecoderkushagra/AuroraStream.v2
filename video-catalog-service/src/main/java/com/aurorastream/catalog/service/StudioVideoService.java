package com.aurorastream.catalog.service;

import com.aurorastream.catalog.dto.event.VideoUploadedEvent;
import com.aurorastream.catalog.dto.request.InitiateUploadRequest;
import com.aurorastream.catalog.dto.request.VideoMetadataRequest;
import com.aurorastream.catalog.dto.response.PresignedUploadResponse;
import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.entity.OutboxEvent;
import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;
import com.aurorastream.catalog.repository.OutboxEventRepository;
import com.aurorastream.catalog.repository.VideoRepository;
import com.aurorastream.catalog.storage.MinioStorageService;
import com.aurorastream.common.exception.BadRequestException;
import com.aurorastream.common.exception.ResourceNotFoundException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.UUID;

/**
 * Creator studio service handling direct S3 upload initiation and metadata finalization
 * with transactional Outbox event creation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class StudioVideoService {

    private final VideoRepository videoRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final MinioStorageService minioStorageService;
    private final ObjectMapper objectMapper;

    @Transactional
    public PresignedUploadResponse initiateUpload(UUID channelId, InitiateUploadRequest request) {
        String sanitizedFilename = request.filename().replaceAll("[^a-zA-Z0-9._-]", "_");
        String s3Key = "raw-uploads/" + UUID.randomUUID() + "/" + sanitizedFilename;

        String presignedUrl = minioStorageService.generatePresignedUploadUrl(s3Key);

        Video video = Video.builder()
                .channelId(channelId)
                .title(request.filename())
                .description("")
                .category("General")
                .tags(new ArrayList<>())
                .visibility(VideoVisibility.PUBLIC)
                .status(VideoStatus.DRAFT)
                .durationSeconds(0)
                .rawS3Key(s3Key)
                .build();

        Video savedVideo = videoRepository.save(video);
        log.info("Initiated video upload session: videoId={} channelId={} s3Key={}",
                savedVideo.getId(), channelId, s3Key);

        return new PresignedUploadResponse(
                savedVideo.getId(),
                presignedUrl,
                s3Key,
                minioStorageService.getPresignedExpirySeconds()
        );
    }

    @Transactional
    public VideoResponse completeUploadAndSaveMetadata(UUID channelId, UUID videoId, VideoMetadataRequest request) {
        Video video = videoRepository.findByIdAndChannelId(videoId, channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));

        video.setTitle(request.title().trim());
        if (request.description() != null) {
            video.setDescription(request.description().trim());
        }
        video.setCategory(request.category().trim());
        if (request.tags() != null) {
            video.setTags(new ArrayList<>(request.tags()));
        }
        if (request.visibility() != null) {
            video.setVisibility(request.visibility());
        }
        if (request.thumbnailUrl() != null) {
            video.setThumbnailUrl(request.thumbnailUrl().trim());
        }

        video.setStatus(VideoStatus.PROCESSING);
        Video updatedVideo = videoRepository.save(video);

        // Transactional Outbox Pattern: Insert VideoUploadedEvent inside the same SQL transaction
        VideoUploadedEvent event = new VideoUploadedEvent(
                updatedVideo.getId(),
                updatedVideo.getChannelId(),
                updatedVideo.getRawS3Key(),
                updatedVideo.getTitle(),
                updatedVideo.getCategory(),
                updatedVideo.getTags(),
                LocalDateTime.now()
        );

        try {
            String payloadJson = objectMapper.writeValueAsString(event);
            OutboxEvent outboxEvent = OutboxEvent.builder()
                    .aggregateType("VIDEO")
                    .aggregateId(updatedVideo.getId().toString())
                    .eventType("VIDEO_UPLOADED")
                    .payload(payloadJson)
                    .status("PENDING")
                    .retryCount(0)
                    .build();

            outboxEventRepository.save(outboxEvent);
            log.info("Persisted transactional outbox event for videoId={}", updatedVideo.getId());
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize VideoUploadedEvent for videoId={}: {}", videoId, e.getMessage(), e);
            throw new BadRequestException("Failed to serialize video upload event: " + e.getMessage());
        }

        return mapToResponse(updatedVideo);
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<VideoResponse> getChannelVideos(UUID channelId, org.springframework.data.domain.Pageable pageable) {
        return videoRepository.findByChannelId(channelId, pageable).map(StudioVideoService::mapToResponse);
    }

    @Transactional
    public void deleteVideo(UUID channelId, UUID videoId) {
        Video video = videoRepository.findByIdAndChannelId(videoId, channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));
        videoRepository.delete(video);
        log.info("Deleted video id={} by channelId={}", videoId, channelId);
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<VideoResponse> getAllVideosAdmin(org.springframework.data.domain.Pageable pageable) {
        return videoRepository.findAll(pageable).map(StudioVideoService::mapToResponse);
    }

    @Transactional
    public void takedownVideoAdmin(UUID videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video", "id", videoId));
        videoRepository.delete(video);
        log.warn("ADMIN TAKEDOWN: Deleted video id={}", videoId);
    }

    public static VideoResponse mapToResponse(Video video) {
        String hlsUrl = video.getHlsMasterUrl();
        if (hlsUrl != null && !hlsUrl.isBlank() && !hlsUrl.startsWith("http://") && !hlsUrl.startsWith("https://")) {
            String cleanPath = hlsUrl.startsWith("/") ? hlsUrl.substring(1) : hlsUrl;
            hlsUrl = "http://localhost:9000/aurora-hls-streams/" + cleanPath;
        }

        return new VideoResponse(
                video.getId(),
                video.getChannelId(),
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
                video.getCreatedAt()
        );
    }
}
