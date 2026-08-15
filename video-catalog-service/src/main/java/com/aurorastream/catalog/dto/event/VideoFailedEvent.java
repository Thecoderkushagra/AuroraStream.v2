package com.aurorastream.catalog.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Domain event consumed by video-catalog-service when transcoding fails.
 */
public record VideoFailedEvent(
        UUID videoId,
        UUID channelId,
        String errorMessage,
        LocalDateTime timestamp
) {}
