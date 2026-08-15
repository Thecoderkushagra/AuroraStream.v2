package com.aurorastream.transcoder.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Domain event dispatched to Kafka topic 'video.events' upon successful HLS ABR transcoding.
 */
public record VideoReadyEvent(
        UUID videoId,
        UUID channelId,
        String hlsMasterUrl,
        int durationSeconds,
        LocalDateTime timestamp
) {}
