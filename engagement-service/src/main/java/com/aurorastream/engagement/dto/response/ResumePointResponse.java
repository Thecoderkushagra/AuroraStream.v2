package com.aurorastream.engagement.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Resume point playback marker response.
 */
public record ResumePointResponse(
        UUID videoId,
        Integer positionSeconds,
        Integer durationSeconds,
        boolean completed,
        LocalDateTime updatedAt
) {}
