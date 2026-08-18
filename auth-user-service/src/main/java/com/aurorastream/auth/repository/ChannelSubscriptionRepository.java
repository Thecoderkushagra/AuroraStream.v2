package com.aurorastream.auth.repository;

import com.aurorastream.auth.entity.ChannelSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for Channel Subscription relationship operations.
 */
@Repository
public interface ChannelSubscriptionRepository extends JpaRepository<ChannelSubscription, UUID> {

    Optional<ChannelSubscription> findBySubscriberIdAndChannelId(UUID subscriberId, UUID channelId);

    boolean existsBySubscriberIdAndChannelId(UUID subscriberId, UUID channelId);

    List<ChannelSubscription> findBySubscriberIdOrderByCreatedAtDesc(UUID subscriberId);

    void deleteBySubscriberIdAndChannelId(UUID subscriberId, UUID channelId);

    long countByChannelId(UUID channelId);
}
