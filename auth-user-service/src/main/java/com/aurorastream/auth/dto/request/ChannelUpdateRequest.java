package com.aurorastream.auth.dto.request;

import jakarta.validation.constraints.Size;

/**
 * Channel update request payload.
 */
public record ChannelUpdateRequest(
        @Size(min = 2, max = 100, message = "Channel name must be between 2 and 100 characters")
        String name,

        String description,

        String avatarUrl,

        String bannerUrl
) {
}
