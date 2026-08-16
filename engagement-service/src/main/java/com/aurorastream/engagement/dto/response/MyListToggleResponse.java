package com.aurorastream.engagement.dto.response;

import java.util.UUID;

/**
 * Response indicating the updated state after toggling a video in MyList.
 */
public record MyListToggleResponse(
        UUID videoId,
        boolean inList
) {}
