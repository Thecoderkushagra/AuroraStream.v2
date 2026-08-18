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

import java.util.HashMap;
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
     * Retrieves channel profile by channel ID (or userId fallback) with caller subscription status.
     */
    @Transactional(readOnly = true)
    public ChannelResponse getChannelById(UUID channelId, UUID currentUserId) {
        Channel channel = channelRepository.findById(channelId)
                .or(() -> channelRepository.findByUserId(channelId))
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));

        boolean isSubscribed = currentUserId != null &&
                channelSubscriptionRepository.existsBySubscriberIdAndChannelId(currentUserId, channel.getId());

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
     * Toggles subscription state for the caller against a target channel (by channel ID or creator user ID).
     */
    @Transactional
    public SubscribeResponse toggleSubscription(UUID subscriberId, UUID channelId) {
        Channel channel = channelRepository.findById(channelId)
                .or(() -> channelRepository.findByUserId(channelId))
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));

        if (subscriberId.equals(channel.getUserId())) {
            throw new BadRequestException("Cannot subscribe to your own channel");
        }

        Optional<ChannelSubscription> existingSub =
                channelSubscriptionRepository.findBySubscriberIdAndChannelId(subscriberId, channel.getId());

        if (existingSub.isPresent()) {
            channelSubscriptionRepository.delete(existingSub.get());
            channel.setSubscriberCount(Math.max(0L, channel.getSubscriberCount() - 1L));
            channelRepository.save(channel);
            log.info("User id={} unsubscribed from channel id={}", subscriberId, channel.getId());
            return new SubscribeResponse(channel.getId(), false, channel.getSubscriberCount());
        } else {
            ChannelSubscription subscription = ChannelSubscription.builder()
                    .subscriberId(subscriberId)
                    .channelId(channel.getId())
                    .build();
            channelSubscriptionRepository.save(subscription);
            channel.setSubscriberCount(channel.getSubscriberCount() + 1L);
            channelRepository.save(channel);
            log.info("User id={} subscribed to channel id={}", subscriberId, channel.getId());
            return new SubscribeResponse(channel.getId(), true, channel.getSubscriberCount());
        }
    }

    /**
     * Retrieves all channels the specified subscriber is currently subscribed to.
     */
    @Transactional(readOnly = true)
    public List<ChannelResponse> getSubscribedChannels(UUID subscriberId) {
        if (subscriberId == null) {
            return List.of();
        }
        List<ChannelSubscription> subscriptions = channelSubscriptionRepository.findBySubscriberIdOrderByCreatedAtDesc(subscriberId);
        if (subscriptions.isEmpty()) {
            return List.of();
        }

        List<UUID> channelIds = subscriptions.stream().map(ChannelSubscription::getChannelId).toList();
        List<Channel> channels = channelRepository.findAllById(channelIds);
        Map<UUID, Channel> channelMap = channels.stream().collect(Collectors.toMap(Channel::getId, c -> c, (a, b) -> a));

        return channelIds.stream()
                .map(channelMap::get)
                .filter(java.util.Objects::nonNull)
                .map(c -> mapToChannelResponse(c, true))
                .toList();
    }

    /**
     * Retrieves top recommended creator channels with caller subscription status.
     */
    @Transactional(readOnly = true)
    public List<ChannelResponse> getRecommendedChannels(UUID currentUserId) {
        List<Channel> channels = channelRepository.findTop20ByOrderBySubscriberCountDesc();
        return channels.stream()
                .map(c -> {
                    boolean isSub = currentUserId != null &&
                            channelSubscriptionRepository.existsBySubscriberIdAndChannelId(currentUserId, c.getId());
                    return mapToChannelResponse(c, isSub);
                })
                .toList();
    }

    /**
     * Searches creator channels by name or handle.
     */
    @Transactional(readOnly = true)
    public List<ChannelResponse> searchChannels(String query, UUID currentUserId) {
        if (query == null || query.isBlank()) {
            return getRecommendedChannels(currentUserId);
        }
        String q = query.trim();
        List<Channel> channels = channelRepository.findByNameContainingIgnoreCaseOrHandleContainingIgnoreCase(q, q);
        return channels.stream()
                .map(c -> {
                    boolean isSub = currentUserId != null &&
                            channelSubscriptionRepository.existsBySubscriberIdAndChannelId(currentUserId, c.getId());
                    return mapToChannelResponse(c, isSub);
                })
                .toList();
    }

    /**
     * Batch fetch channel summary metadata for internal OpenFeign clients (supports channelId or userId lookup).
     */
    @Transactional(readOnly = true)
    public Map<UUID, ChannelSummaryResponse> getChannelsBatch(List<UUID> channelIds) {
        if (channelIds == null || channelIds.isEmpty()) {
            return Map.of();
        }

        List<Channel> channels = channelRepository.findAllByIdInOrUserIdIn(channelIds, channelIds);
        Map<UUID, ChannelSummaryResponse> result = new HashMap<>();
        for (Channel ch : channels) {
            ChannelSummaryResponse summary = new ChannelSummaryResponse(
                    ch.getId(),
                    ch.getUserId(),
                    ch.getHandle(),
                    ch.getName(),
                    ch.getAvatarUrl(),
                    ch.getSubscriberCount()
            );
            result.put(ch.getId(), summary);
            if (ch.getUserId() != null) {
                result.put(ch.getUserId(), summary);
            }
        }
        return result;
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
