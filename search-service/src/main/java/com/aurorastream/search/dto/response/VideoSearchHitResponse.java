package com.aurorastream.search.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Detailed search result hit item projected from Elasticsearch read-model.
 */
public record VideoSearchHitResponse(
        String id,
        String channelId,
        String channelName,
        String title,
        String description,
        String category,
        List<String> tags,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        Long viewCount,
        Long likeCount,
        LocalDateTime createdAt
) {}
