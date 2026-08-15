package com.aurorastream.transcoder.dto.event;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Domain event consumed by transcoder-worker when a creator completes raw media upload.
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
