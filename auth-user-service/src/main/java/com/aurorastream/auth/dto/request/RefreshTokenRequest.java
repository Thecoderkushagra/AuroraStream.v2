package com.aurorastream.auth.dto.request;

import jakarta.validation.constraints.NotBlank;

/**
 * Token refresh request payload.
 */
public record RefreshTokenRequest(
        @NotBlank(message = "Refresh token is required")
        String refreshToken
) {
}
