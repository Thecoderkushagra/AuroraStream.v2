package com.aurorastream.auth.dto.response;

import java.util.UUID;

/**
 * Result payload returned when a user subscribes or unsubscribes from a channel.
 */
public record SubscribeResponse(
        UUID channelId,
        boolean subscribed,
        long currentSubscriberCount
) {
}
