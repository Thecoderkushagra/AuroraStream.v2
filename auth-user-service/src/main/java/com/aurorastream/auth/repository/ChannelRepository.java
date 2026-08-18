package com.aurorastream.auth.repository;

import com.aurorastream.auth.entity.Channel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for Creator Channel operations.
 */
@Repository
public interface ChannelRepository extends JpaRepository<Channel, UUID> {

    Optional<Channel> findByUserId(UUID userId);

    Optional<Channel> findByHandle(String handle);

    List<Channel> findAllByIdIn(Collection<UUID> ids);

    List<Channel> findAllByIdInOrUserIdIn(Collection<UUID> ids, Collection<UUID> userIds);

    List<Channel> findTop20ByOrderBySubscriberCountDesc();

    List<Channel> findByNameContainingIgnoreCaseOrHandleContainingIgnoreCase(String name, String handle);

    boolean existsByHandle(String handle);

    boolean existsByUserId(UUID userId);
}
