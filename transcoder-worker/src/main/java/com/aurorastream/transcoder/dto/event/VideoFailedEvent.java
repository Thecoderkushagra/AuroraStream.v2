package com.aurorastream.transcoder.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Domain event dispatched to Kafka topic 'video.events' upon transcoding or I/O failure.
 */
public record VideoFailedEvent(
        UUID videoId,
        UUID channelId,
        String errorMessage,
        LocalDateTime timestamp
) {}
