package com.aurorastream.engagement.service;

import com.aurorastream.engagement.dto.event.PlaybackHeartbeatEvent;
import com.aurorastream.engagement.dto.request.PlaybackProgressRequest;
import com.aurorastream.engagement.dto.response.ResumePointResponse;
import com.aurorastream.engagement.entity.WatchHistoryArchive;
import com.aurorastream.engagement.repository.WatchHistoryArchiveRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * High-throughput playback progress ingestion service.
 * Performs sub-millisecond Redis fast writes and dispatches asynchronous Kafka heartbeats.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlaybackProgressService {

    public static final String TOPIC_PLAYBACK_HEARTBEATS = "playback.heartbeats";
    private static final Duration RESUME_TTL = Duration.ofDays(30);

    private final StringRedisTemplate redisTemplate;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final WatchHistoryArchiveRepository watchHistoryArchiveRepository;
    private final ObjectMapper objectMapper;

    public void recordProgress(UUID userId, PlaybackProgressRequest request) {
        String redisKey = buildResumeKey(userId, request.videoId());
        LocalDateTime now = LocalDateTime.now();

        // 1. Sub-millisecond atomic fast-write to Redis cache (30-day TTL)
        try {
            Map<String, Object> progressPayload = new HashMap<>();
            progressPayload.put("positionSeconds", request.positionSeconds());
            progressPayload.put("durationSeconds", request.durationSeconds());
            progressPayload.put("completed", request.positionSeconds() >= (request.durationSeconds() * 0.90));
            progressPayload.put("updatedAt", now.toString());

            String jsonPayload = objectMapper.writeValueAsString(progressPayload);
            redisTemplate.opsForValue().set(redisKey, jsonPayload, RESUME_TTL);
            log.trace("Cached playback progress in Redis: key={}", redisKey);
        } catch (Exception ex) {
            log.warn("Failed to write playback progress to Redis key={}: {}", redisKey, ex.getMessage());
        }

        // 2. Publish lightweight heartbeat event to Kafka for write-behind persistence
        PlaybackHeartbeatEvent event = new PlaybackHeartbeatEvent(
                userId,
                request.videoId(),
                request.positionSeconds(),
                request.durationSeconds(),
                now
        );

        try {
            String eventJson = objectMapper.writeValueAsString(event);
            String messageKey = userId.toString() + ":" + request.videoId().toString();
            kafkaTemplate.send(TOPIC_PLAYBACK_HEARTBEATS, messageKey, eventJson);
            log.trace("Emitted playback heartbeat to Kafka topic={}", TOPIC_PLAYBACK_HEARTBEATS);
        } catch (JsonProcessingException ex) {
            log.error("Failed to serialize PlaybackHeartbeatEvent for user={} video={}: {}",
                    userId, request.videoId(), ex.getMessage());
        }
    }

    public ResumePointResponse getResumePoint(UUID userId, UUID videoId) {
        String redisKey = buildResumeKey(userId, videoId);

        // Check Redis fast hot-tier first
        try {
            String cachedJson = redisTemplate.opsForValue().get(redisKey);
            if (cachedJson != null && !cachedJson.isBlank()) {
                JsonNode node = objectMapper.readTree(cachedJson);
                int position = node.path("positionSeconds").asInt(0);
                int duration = node.path("durationSeconds").asInt(0);
                boolean completed = node.path("completed").asBoolean(false);
                String updatedAtStr = node.path("updatedAt").asText(null);
                LocalDateTime updatedAt = updatedAtStr != null ? LocalDateTime.parse(updatedAtStr) : LocalDateTime.now();

                log.debug("Found resume point in Redis for user={} video={}", userId, videoId);
                return new ResumePointResponse(videoId, position, duration, completed, updatedAt);
            }
        } catch (Exception ex) {
            log.warn("Redis read error for key={}: {}. Falling back to PostgreSQL.", redisKey, ex.getMessage());
        }

        // Fallback to PostgreSQL cold-tier archive
        Optional<WatchHistoryArchive> archiveOpt = watchHistoryArchiveRepository.findByUserIdAndVideoId(userId, videoId);
        if (archiveOpt.isPresent()) {
            WatchHistoryArchive archive = archiveOpt.get();
            log.debug("Found resume point in PostgreSQL archive for user={} video={}", userId, videoId);
            return new ResumePointResponse(
                    archive.getVideoId(),
                    archive.getLastPositionSeconds(),
                    archive.getDurationSeconds(),
                    archive.getCompleted(),
                    archive.getUpdatedAt()
            );
        }

        // Default marker for new playback session
        return new ResumePointResponse(videoId, 0, 0, false, null);
    }

    private String buildResumeKey(UUID userId, UUID videoId) {
        return "user:" + userId + ":resume:" + videoId;
    }
}
