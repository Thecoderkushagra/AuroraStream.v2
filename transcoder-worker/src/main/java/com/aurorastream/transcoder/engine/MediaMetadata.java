package com.aurorastream.transcoder.engine;

/**
 * Extracted media stream metadata from ffprobe.
 */
public record MediaMetadata(
        int durationSeconds,
        int width,
        int height,
        String codecName
) {}
