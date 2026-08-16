package com.aurorastream.recommendation.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Kafka event model consumed from 'playback.heartbeats' for real-time user affinity learning.
 */
public record PlaybackHeartbeatEvent(
        UUID userId,
        UUID videoId,
        Integer positionSeconds,
        Integer durationSeconds,
        LocalDateTime timestamp
) {}
