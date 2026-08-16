package com.aurorastream.engagement.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * High-frequency playback heartbeat request payload emitted by client players.
 */
public record PlaybackProgressRequest(
        @NotNull(message = "Video ID is required")
        UUID videoId,

        @NotNull(message = "Position seconds is required")
        @Min(value = 0, message = "Position seconds cannot be negative")
        Integer positionSeconds,

        @NotNull(message = "Duration seconds is required")
        @Min(value = 0, message = "Duration seconds cannot be negative")
        Integer durationSeconds
) {}
