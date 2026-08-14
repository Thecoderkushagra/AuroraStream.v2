package com.aurorastream.auth.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Detailed channel profile response including subscription state for the caller.
 */
public record ChannelResponse(
        UUID id,
        UUID userId,
        String handle,
        String name,
        String description,
        String avatarUrl,
        String bannerUrl,
        long subscriberCount,
        boolean isSubscribed,
        LocalDateTime createdAt
) {
}
