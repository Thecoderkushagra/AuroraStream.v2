package com.aurorastream.recommendation.messaging;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.recommendation.client.VideoServiceClient;
import com.aurorastream.recommendation.client.VideoSummaryResponse;
import com.aurorastream.recommendation.dto.event.PlaybackHeartbeatEvent;
import com.aurorastream.recommendation.storage.UserAffinityStore;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Kafka consumer listening to 'playback.heartbeats' to learn user preferences in real time
 * and increment tag affinities in Redis Sorted Sets.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PlaybackAffinityConsumer {

    private final UserAffinityStore userAffinityStore;
    private final VideoServiceClient videoServiceClient;
    private final ObjectMapper objectMapper;

    @KafkaListener(
            topics = "playback.heartbeats",
            groupId = "${spring.kafka.consumer.group-id:aurora-recommendation-group}"
    )
    public void onPlaybackHeartbeat(String payload) {
        try {
            PlaybackHeartbeatEvent event = objectMapper.readValue(payload, PlaybackHeartbeatEvent.class);
            if (event.userId() == null || event.videoId() == null) {
                return;
            }

            // 1. Record seen video in Redis Set
            userAffinityStore.recordSeenVideo(event.userId(), event.videoId().toString());

            // 2. Fetch video metadata via OpenFeign to retrieve tags & category
            ApiResponse<Map<UUID, VideoSummaryResponse>> response =
                    videoServiceClient.getVideosBatch(List.of(event.videoId()));

            if (response != null && response.data() != null && response.data().containsKey(event.videoId())) {
                VideoSummaryResponse video = response.data().get(event.videoId());

                List<String> tagsToBoost = new ArrayList<>();
                if (video.tags() != null) {
                    tagsToBoost.addAll(video.tags());
                }
                if (video.category() != null && !video.category().isBlank()) {
                    tagsToBoost.add(video.category());
                }

                if (!tagsToBoost.isEmpty()) {
                    // Compute dynamic weight: 3.0 if watched >= 50% of video duration, otherwise 1.0
                    double weight = 1.0;
                    if (event.positionSeconds() != null && event.durationSeconds() != null
                            && event.durationSeconds() > 0
                            && event.positionSeconds() >= (event.durationSeconds() * 0.5)) {
                        weight = 3.0;
                    }

                    userAffinityStore.incrementTagAffinities(event.userId(), tagsToBoost, weight);
                    log.info("Successfully updated tag affinities for userId={} videoId={} tags={} weight={}",
                            event.userId(), event.videoId(), tagsToBoost, weight);
                }
            } else {
                log.warn("Could not fetch metadata for videoId={} to calculate affinity update", event.videoId());
            }

        } catch (Exception ex) {
            log.error("Failed to process playback heartbeat on recommendation consumer: {}", payload, ex);
        }
    }
}
