package com.aurorastream.engagement.repository;

import com.aurorastream.engagement.entity.MyList;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for MyList bookmarks.
 */
@Repository
public interface MyListRepository extends JpaRepository<MyList, UUID> {

    Page<MyList> findByUserId(UUID userId, Pageable pageable);

    Optional<MyList> findByUserIdAndVideoId(UUID userId, UUID videoId);

    boolean existsByUserIdAndVideoId(UUID userId, UUID videoId);

    void deleteByUserIdAndVideoId(UUID userId, UUID videoId);
}
