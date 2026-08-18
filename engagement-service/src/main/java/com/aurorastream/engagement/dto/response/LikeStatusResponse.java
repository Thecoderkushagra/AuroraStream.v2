package com.aurorastream.engagement.dto.response;

import java.util.UUID;

/**
 * Immutable DTO record representing whether the current user has liked a video.
 */
public record LikeStatusResponse(
        UUID videoId,
        boolean isLiked
) {}
