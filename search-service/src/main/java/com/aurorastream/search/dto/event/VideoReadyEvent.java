package com.aurorastream.search.dto.event;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Event payload emitted by transcoder-worker when ABR transcoding completes successfully.
 */
public record VideoReadyEvent(
        UUID videoId,
        UUID channelId,
        String hlsMasterUrl,
        Integer durationSeconds,
        LocalDateTime timestamp
) {}
