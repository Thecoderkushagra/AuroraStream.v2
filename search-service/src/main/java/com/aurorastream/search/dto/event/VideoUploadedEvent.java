package com.aurorastream.search.dto.event;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Event payload emitted by video-catalog-service when a video upload is finalized.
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
