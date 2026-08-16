package com.aurorastream.catalog.client;

import java.util.UUID;

/**
 * Creator channel summary DTO projection for cross-service batch enrichment.
 */
public record ChannelSummaryResponse(
        UUID id,
        UUID userId,
        String handle,
        String name,
        String avatarUrl,
        long subscriberCount
) {}
