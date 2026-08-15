package com.aurorastream.catalog.repository;

import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for Video entities.
 */
@Repository
public interface VideoRepository extends JpaRepository<Video, UUID> {

    Page<Video> findByChannelId(UUID channelId, Pageable pageable);

    Optional<Video> findByIdAndChannelId(UUID id, UUID channelId);

    Page<Video> findByStatusAndVisibility(VideoStatus status, VideoVisibility visibility, Pageable pageable);
}
