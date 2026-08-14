package com.aurorastream.auth.dto.response;

import com.aurorastream.auth.entity.UserRole;
import com.aurorastream.auth.entity.UserStatus;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Public and authenticated profile response for a user account.
 */
public record UserProfileResponse(
        UUID id,
        String email,
        UserRole role,
        UserStatus status,
        ChannelSummaryResponse channel,
        LocalDateTime createdAt
) {
}
