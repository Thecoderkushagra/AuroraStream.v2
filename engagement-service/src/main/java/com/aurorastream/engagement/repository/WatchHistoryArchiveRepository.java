package com.aurorastream.engagement.repository;

import com.aurorastream.engagement.entity.WatchHistoryArchive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for long-term WatchHistoryArchive records.
 */
@Repository
public interface WatchHistoryArchiveRepository extends JpaRepository<WatchHistoryArchive, UUID> {

    Page<WatchHistoryArchive> findByUserId(UUID userId, Pageable pageable);

    Optional<WatchHistoryArchive> findByUserIdAndVideoId(UUID userId, UUID videoId);
}
