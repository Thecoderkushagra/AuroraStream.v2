package com.aurorastream.catalog.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Domain event consumed by video-catalog-service when transcoding completes.
 */
public record VideoReadyEvent(
        UUID videoId,
        UUID channelId,
        String hlsMasterUrl,
        int durationSeconds,
        LocalDateTime timestamp
) {}
