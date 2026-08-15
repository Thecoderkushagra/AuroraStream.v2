package com.aurorastream.catalog.dto.event;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Domain event dispatched to Kafka topic 'video.events' upon video upload completion.
 * Triggers asynchronous ABR transcoding in transcoder-worker.
 */
public record VideoUploadedEvent(
        UUID videoId,
        UUID channelId,
        String rawS3Key,
        String title,
        String category,
        List<String> tags,
        LocalDateTime timestamp
) {}
