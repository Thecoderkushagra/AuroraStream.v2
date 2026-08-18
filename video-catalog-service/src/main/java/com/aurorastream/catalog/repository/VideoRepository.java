package com.aurorastream.catalog.repository;

import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.entity.VideoVisibility;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    Page<Video> findByStatusAndVisibilityAndCategoryIgnoreCase(VideoStatus status, VideoVisibility visibility, String category, Pageable pageable);

    @Modifying
    @Query("UPDATE Video v SET v.viewCount = v.viewCount + 1 WHERE v.id = :id")
    int incrementViewCount(@Param("id") UUID id);

    @Modifying
    @Query("UPDATE Video v SET v.likeCount = v.likeCount + 1 WHERE v.id = :id")
    int incrementLikeCount(@Param("id") UUID id);

    @Modifying
    @Query("UPDATE Video v SET v.likeCount = CASE WHEN v.likeCount > 0 THEN v.likeCount - 1 ELSE 0 END WHERE v.id = :id")
    int decrementLikeCount(@Param("id") UUID id);
}
