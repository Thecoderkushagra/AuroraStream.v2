package com.aurorastream.engagement.repository;

import com.aurorastream.engagement.entity.VideoLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for user VideoLike entities.
 */
@Repository
public interface VideoLikeRepository extends JpaRepository<VideoLike, UUID> {

    Optional<VideoLike> findByUserIdAndVideoId(UUID userId, UUID videoId);

    boolean existsByUserIdAndVideoId(UUID userId, UUID videoId);

    void deleteByUserIdAndVideoId(UUID userId, UUID videoId);

    long countByVideoId(UUID videoId);
}
