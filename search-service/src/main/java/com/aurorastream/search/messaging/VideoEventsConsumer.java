package com.aurorastream.search.messaging;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.search.client.ChannelServiceClient;
import com.aurorastream.search.client.ChannelSummaryResponse;
import com.aurorastream.search.document.VideoDocument;
import com.aurorastream.search.dto.event.VideoReadyEvent;
import com.aurorastream.search.dto.event.VideoUploadedEvent;
import com.aurorastream.search.service.VideoIndexService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Kafka event consumer synchronizing video metadata updates into the Elasticsearch 'videos_v2' search index.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class VideoEventsConsumer {

    private final VideoIndexService videoIndexService;
    private final ChannelServiceClient channelServiceClient;
    private final ObjectMapper objectMapper;

    @KafkaListener(
            topics = "video.events",
            groupId = "${spring.kafka.consumer.group-id:aurora-search-group}"
    )
    public void onVideoEvent(String payload) {
        try {
            JsonNode rootNode = objectMapper.readTree(payload);

            if (rootNode.has("hlsMasterUrl") && rootNode.has("durationSeconds")) {
                // VideoReadyEvent dispatched when transcoding completes
                VideoReadyEvent readyEvent = objectMapper.treeToValue(rootNode, VideoReadyEvent.class);
                handleVideoReadyEvent(readyEvent);
            } else if (rootNode.has("title") && rootNode.has("rawS3Key")) {
                // VideoUploadedEvent dispatched when video metadata is saved
                VideoUploadedEvent uploadedEvent = objectMapper.treeToValue(rootNode, VideoUploadedEvent.class);
                handleVideoUploadedEvent(uploadedEvent);
            } else {
                log.debug("Received unrecognized video event payload on search consumer: {}", payload);
            }
        } catch (Exception ex) {
            log.error("Failed to process video event on search consumer: {}", payload, ex);
        }
    }

    private void handleVideoUploadedEvent(VideoUploadedEvent event) {
        String videoId = event.videoId().toString();
        log.info("Processing VideoUploadedEvent in search-service for videoId={}", videoId);

        String channelName = resolveChannelName(event.channelId());

        Optional<VideoDocument> existingOpt = videoIndexService.findById(videoId);
        VideoDocument document = existingOpt.orElseGet(() -> VideoDocument.builder()
                .id(videoId)
                .channelId(event.channelId().toString())
                .channelName(channelName)
                .title(event.title())
                .category(event.category())
                .tags(event.tags() != null ? new ArrayList<>(event.tags()) : new ArrayList<>())
                .createdAt(event.timestamp() != null ? event.timestamp() : LocalDateTime.now())
                .status("PROCESSING")
                .viewCount(0L)
                .likeCount(0L)
                .durationSeconds(0)
                .build());

        document.setTitle(event.title());
        document.setCategory(event.category());
        if (event.tags() != null) {
            document.setTags(new ArrayList<>(event.tags()));
        }
        if (channelName != null && !channelName.isBlank()) {
            document.setChannelName(channelName);
        }

        videoIndexService.indexVideo(document);
    }

    private void handleVideoReadyEvent(VideoReadyEvent event) {
        String videoId = event.videoId().toString();
        log.info("Processing VideoReadyEvent in search-service for videoId={}", videoId);

        String channelName = resolveChannelName(event.channelId());

        Optional<VideoDocument> existingOpt = videoIndexService.findById(videoId);
        VideoDocument document;

        if (existingOpt.isPresent()) {
            document = existingOpt.get();
            document.setHlsMasterUrl(event.hlsMasterUrl());
            document.setDurationSeconds(event.durationSeconds());
            document.setStatus("READY");
            if (channelName != null && !channelName.isBlank()) {
                document.setChannelName(channelName);
            }
        } else {
            document = VideoDocument.builder()
                    .id(videoId)
                    .channelId(event.channelId() != null ? event.channelId().toString() : null)
                    .channelName(channelName)
                    .title("Video " + videoId)
                    .category("General")
                    .tags(new ArrayList<>())
                    .durationSeconds(event.durationSeconds())
                    .hlsMasterUrl(event.hlsMasterUrl())
                    .createdAt(event.timestamp() != null ? event.timestamp() : LocalDateTime.now())
                    .status("READY")
                    .viewCount(0L)
                    .likeCount(0L)
                    .build();
        }

        videoIndexService.indexVideo(document);
    }

    private String resolveChannelName(UUID channelId) {
        if (channelId == null) {
            return "Creator";
        }
        try {
            ApiResponse<Map<UUID, ChannelSummaryResponse>> response =
                    channelServiceClient.getChannelsBatch(List.of(channelId));
            if (response != null && response.data() != null && response.data().containsKey(channelId)) {
                ChannelSummaryResponse channel = response.data().get(channelId);
                return channel.name();
            }
        } catch (Exception ex) {
            log.warn("Failed to fetch channel name for channelId={} via OpenFeign: {}", channelId, ex.getMessage());
        }
        return "Creator";
    }
}
