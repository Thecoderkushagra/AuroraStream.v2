package com.aurorastream.engagement.dto.response;

import java.util.UUID;

/**
 * Immutable DTO record returned after toggling a video like.
 */
public record LikeToggleResponse(
        UUID videoId,
        boolean isLiked,
        long likeCount
) {}
