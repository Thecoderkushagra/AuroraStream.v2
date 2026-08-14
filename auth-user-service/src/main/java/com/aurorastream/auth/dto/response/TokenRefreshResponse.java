package com.aurorastream.auth.dto.response;

/**
 * Token refresh response payload returning newly rotated access and refresh tokens.
 */
public record TokenRefreshResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresInMs
) {
    public static TokenRefreshResponse of(String accessToken, String refreshToken, long expiresInMs) {
        return new TokenRefreshResponse(accessToken, refreshToken, "Bearer", expiresInMs);
    }
}
