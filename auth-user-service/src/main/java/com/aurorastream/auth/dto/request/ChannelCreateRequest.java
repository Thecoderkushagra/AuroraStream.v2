package com.aurorastream.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Channel creation request payload.
 */
public record ChannelCreateRequest(
        @NotBlank(message = "Channel name is required")
        @Size(min = 2, max = 100, message = "Channel name must be between 2 and 100 characters")
        String name,

        @NotBlank(message = "Channel handle is required")
        @Pattern(regexp = "^[a-zA-Z0-9_-]{3,50}$", message = "Handle must be 3-50 alphanumeric characters or hyphens/underscores")
        String handle,

        String description,

        String avatarUrl,

        String bannerUrl
) {
}
