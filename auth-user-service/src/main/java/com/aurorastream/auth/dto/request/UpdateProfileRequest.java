package com.aurorastream.auth.dto.request;

import jakarta.validation.constraints.Size;

/**
 * Request payload for updating user profile / channel metadata.
 */
public record UpdateProfileRequest(
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        String name,

        String avatarUrl
) {
}
