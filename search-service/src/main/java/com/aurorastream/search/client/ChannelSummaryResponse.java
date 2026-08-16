package com.aurorastream.search.client;

import java.util.UUID;

/**
 * Creator channel metadata summary for Elasticsearch search document enrichment.
 */
public record ChannelSummaryResponse(
        UUID id,
        UUID userId,
        String handle,
        String name,
        String avatarUrl,
        long subscriberCount
) {}
