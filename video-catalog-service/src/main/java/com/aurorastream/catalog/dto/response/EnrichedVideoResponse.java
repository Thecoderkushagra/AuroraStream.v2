package com.aurorastream.catalog.dto.response;

import com.aurorastream.catalog.client.ChannelSummaryResponse;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * High-performance composite video response enriched with creator channel metadata via OpenFeign.
 */
public record EnrichedVideoResponse(
        UUID id,
        String title,
        String description,
        String category,
        List<String> tags,
        VideoVisibility visibility,
        VideoStatus status,
        Integer durationSeconds,
        String hlsMasterUrl,
        String thumbnailUrl,
        Long viewCount,
        Long likeCount,
        LocalDateTime createdAt,
        ChannelSummaryResponse channel
) {}
