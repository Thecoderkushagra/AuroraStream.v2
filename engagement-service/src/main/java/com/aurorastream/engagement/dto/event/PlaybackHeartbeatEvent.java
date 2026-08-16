package com.aurorastream.engagement.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * High-throughput asynchronous playback heartbeat event published to Kafka 'playback.heartbeats' topic.
 */
public record PlaybackHeartbeatEvent(
        UUID userId,
        UUID videoId,
        Integer positionSeconds,
        Integer durationSeconds,
        LocalDateTime timestamp
) {}
