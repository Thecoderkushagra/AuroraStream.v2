package com.aurorastream.engagement.dto.response;

import com.aurorastream.engagement.client.VideoSummaryResponse;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * User playlist / bookmark item enriched with video catalog metadata via OpenFeign.
 */
public record EnrichedMyListResponse(
        UUID id,
        UUID videoId,
        LocalDateTime addedAt,
        VideoSummaryResponse video
) {}
