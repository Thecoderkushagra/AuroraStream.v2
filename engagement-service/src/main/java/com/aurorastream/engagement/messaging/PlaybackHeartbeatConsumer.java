package com.aurorastream.engagement.messaging;

import com.aurorastream.engagement.dto.event.PlaybackHeartbeatEvent;
import com.aurorastream.engagement.entity.WatchHistoryArchive;
import com.aurorastream.engagement.repository.WatchHistoryArchiveRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Write-behind asynchronous Kafka consumer batch-persisting playback progress markers
 * into PostgreSQL watch_history_archive.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PlaybackHeartbeatConsumer {

    private final WatchHistoryArchiveRepository watchHistoryArchiveRepository;
    private final ObjectMapper objectMapper;

    @KafkaListener(
            topics = "playback.heartbeats",
            groupId = "${spring.kafka.consumer.group-id:aurora-engagement-group}"
    )
    @Transactional
    public void onPlaybackHeartbeat(String payload) {
        try {
            PlaybackHeartbeatEvent event = objectMapper.readValue(payload, PlaybackHeartbeatEvent.class);
            log.trace("Consuming playback heartbeat for user={} video={} position={}s",
                    event.userId(), event.videoId(), event.positionSeconds());

            boolean isCompleted = event.durationSeconds() > 0 &&
                    event.positionSeconds() >= (event.durationSeconds() * 0.90);

            Optional<WatchHistoryArchive> existingOpt =
                    watchHistoryArchiveRepository.findByUserIdAndVideoId(event.userId(), event.videoId());

            if (existingOpt.isPresent()) {
                WatchHistoryArchive archive = existingOpt.get();
                archive.setLastPositionSeconds(event.positionSeconds());
                archive.setDurationSeconds(event.durationSeconds());
                if (isCompleted) {
                    archive.setCompleted(true);
                }
                watchHistoryArchiveRepository.save(archive);
            } else {
                WatchHistoryArchive newArchive = WatchHistoryArchive.builder()
                        .userId(event.userId())
                        .videoId(event.videoId())
                        .lastPositionSeconds(event.positionSeconds())
                        .durationSeconds(event.durationSeconds())
                        .completed(isCompleted)
                        .build();
                watchHistoryArchiveRepository.save(newArchive);
            }

            log.debug("Persisted write-behind watch history record for user={} video={}",
                    event.userId(), event.videoId());

        } catch (Exception ex) {
            log.error("Failed to process playback heartbeat from Kafka: {}", payload, ex);
        }
    }
}
