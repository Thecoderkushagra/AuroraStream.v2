package com.aurorastream.engagement.client;

import java.util.List;
import java.util.UUID;

/**
 * Lightweight video summary DTO projection for cross-service batch metadata enrichment.
 */
public record VideoSummaryResponse(
        UUID id,
        UUID channelId,
        String title,
        String category,
        List<String> tags,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        String status
) {}
