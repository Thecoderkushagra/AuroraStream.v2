package com.aurorastream.auth.service;

import com.aurorastream.auth.dto.request.ChannelUpdateRequest;
import com.aurorastream.auth.dto.response.ChannelResponse;
import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.dto.response.SubscribeResponse;
import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.ChannelSubscription;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.ChannelSubscriptionRepository;
import com.aurorastream.common.exception.BadRequestException;
import com.aurorastream.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for channel profile operations, subscription management,
 * and internal inter-service batch lookups.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChannelService {

    private final ChannelRepository channelRepository;
    private final ChannelSubscriptionRepository channelSubscriptionRepository;

    /**
     * Retrieves channel profile by channel ID with caller subscription status.
     */
    @Transactional(readOnly = true)
    public ChannelResponse getChannelById(UUID channelId, UUID currentUserId) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));

        boolean isSubscribed = currentUserId != null &&
                channelSubscriptionRepository.existsBySubscriberIdAndChannelId(currentUserId, channelId);

        return mapToChannelResponse(channel, isSubscribed);
    }

    /**
     * Retrieves channel profile by unique handle with caller subscription status.
     */
    @Transactional(readOnly = true)
    public ChannelResponse getChannelByHandle(String handle, UUID currentUserId) {
        String normalizedHandle = handle.toLowerCase().trim();
        Channel channel = channelRepository.findByHandle(normalizedHandle)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "handle", handle));

        boolean isSubscribed = currentUserId != null &&
                channelSubscriptionRepository.existsBySubscriberIdAndChannelId(currentUserId, channel.getId());

        return mapToChannelResponse(channel, isSubscribed);
    }

    /**
     * Updates channel profile details for the authenticated channel owner.
     */
    @Transactional
    public ChannelResponse updateChannel(UUID userId, ChannelUpdateRequest request) {
        Channel channel = channelRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel for user", "userId", userId));

        if (request.name() != null && !request.name().isBlank()) {
            channel.setName(request.name().trim());
        }
        if (request.description() != null) {
            channel.setDescription(request.description());
        }
        if (request.avatarUrl() != null) {
            channel.setAvatarUrl(request.avatarUrl());
        }
        if (request.bannerUrl() != null) {
            channel.setBannerUrl(request.bannerUrl());
        }

        Channel updated = channelRepository.save(channel);
        log.info("Channel id={} updated by user id={}", updated.getId(), userId);

        return mapToChannelResponse(updated, false);
    }

    /**
     * Toggles subscription state for the caller against a target channel.
     */
    @Transactional
    public SubscribeResponse toggleSubscription(UUID subscriberId, UUID channelId) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));

        if (subscriberId.equals(channel.getUserId())) {
            throw new BadRequestException("Cannot subscribe to your own channel");
        }

        Optional<ChannelSubscription> existingSub =
                channelSubscriptionRepository.findBySubscriberIdAndChannelId(subscriberId, channelId);

        if (existingSub.isPresent()) {
            channelSubscriptionRepository.delete(existingSub.get());
            channel.setSubscriberCount(Math.max(0L, channel.getSubscriberCount() - 1L));
            channelRepository.save(channel);
            log.info("User id={} unsubscribed from channel id={}", subscriberId, channelId);
            return new SubscribeResponse(channelId, false, channel.getSubscriberCount());
        } else {
            ChannelSubscription subscription = ChannelSubscription.builder()
                    .subscriberId(subscriberId)
                    .channelId(channelId)
                    .build();
            channelSubscriptionRepository.save(subscription);
            channel.setSubscriberCount(channel.getSubscriberCount() + 1L);
            channelRepository.save(channel);
            log.info("User id={} subscribed to channel id={}", subscriberId, channelId);
            return new SubscribeResponse(channelId, true, channel.getSubscriberCount());
        }
    }

    /**
     * Batch fetch channel summary metadata for internal OpenFeign clients (prevents N+1 query cascades).
     */
    @Transactional(readOnly = true)
    public Map<UUID, ChannelSummaryResponse> getChannelsBatch(List<UUID> channelIds) {
        if (channelIds == null || channelIds.isEmpty()) {
            return Map.of();
        }

        List<Channel> channels = channelRepository.findAllByIdIn(channelIds);
        return channels.stream()
                .collect(Collectors.toMap(
                        Channel::getId,
                        ch -> new ChannelSummaryResponse(
                                ch.getId(),
                                ch.getUserId(),
                                ch.getHandle(),
                                ch.getName(),
                                ch.getAvatarUrl(),
                                ch.getSubscriberCount()
                        )
                ));
    }

    private ChannelResponse mapToChannelResponse(Channel channel, boolean isSubscribed) {
        return new ChannelResponse(
                channel.getId(),
                channel.getUserId(),
                channel.getHandle(),
                channel.getName(),
                channel.getDescription(),
                channel.getAvatarUrl(),
                channel.getBannerUrl(),
                channel.getSubscriberCount(),
                isSubscribed,
                channel.getCreatedAt()
        );
    }
}
