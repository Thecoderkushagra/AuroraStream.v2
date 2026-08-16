package com.aurorastream.engagement.dto.response;

import com.aurorastream.engagement.client.VideoSummaryResponse;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Watch history item enriched with video catalog metadata via OpenFeign.
 */
public record EnrichedWatchHistoryResponse(
        UUID id,
        UUID videoId,
        Integer lastPositionSeconds,
        Integer durationSeconds,
        boolean completed,
        LocalDateTime updatedAt,
        VideoSummaryResponse video
) {}
