package com.aurorastream.engagement.client;

import java.util.UUID;

/**
 * Lightweight video summary DTO projection for cross-service batch metadata enrichment.
 */
public record VideoSummaryResponse(
        UUID id,
        UUID channelId,
        String title,
        String category,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        String status
) {}
