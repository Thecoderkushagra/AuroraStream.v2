package com.aurorastream.catalog.dto.response;

import com.aurorastream.catalog.entity.VideoStatus;

import java.util.UUID;

/**
 * Lightweight video summary DTO projection for cross-service batch metadata resolution.
 */
public record VideoSummaryResponse(
        UUID id,
        UUID channelId,
        String title,
        String category,
        Integer durationSeconds,
        String thumbnailUrl,
        String hlsMasterUrl,
        VideoStatus status
) {}
