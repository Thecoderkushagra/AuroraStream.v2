package com.aurorastream.auth.dto.response;

import java.util.UUID;

/**
 * Lightweight channel summary for nested user profiles and internal Feign batch lookup.
 */
public record ChannelSummaryResponse(
        UUID id,
        UUID userId,
        String handle,
        String name,
        String avatarUrl,
        long subscriberCount
) {
}
