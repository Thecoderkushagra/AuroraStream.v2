package com.aurorastream.catalog.dto.response;

import com.aurorastream.catalog.entity.VideoStatus;

import java.util.List;
import java.util.UUID;

/**
 * Lightweight video summary DTO projection for cross-service batch metadata resolution.
 */
public record VideoSummaryResponse(
        UUID id,
        UUID channelId,
        String title,
        String category,
        List<String> tags,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        VideoStatus status
) {}
