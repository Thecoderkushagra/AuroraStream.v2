package com.aurorastream.recommendation.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO record representing a scored and ranked personalized video recommendation.
 */
public record RecommendedVideoResponse(
        String id,
        String channelId,
        String channelName,
        String title,
        String category,
        List<String> tags,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        Long viewCount,
        Long likeCount,
        LocalDateTime createdAt,
        double score
) {}
