package com.aurorastream.engagement.service;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.engagement.client.VideoServiceClient;
import com.aurorastream.engagement.dto.response.LikeStatusResponse;
import com.aurorastream.engagement.dto.response.LikeToggleResponse;
import com.aurorastream.engagement.entity.VideoLike;
import com.aurorastream.engagement.repository.VideoLikeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Service managing video like interactions, persistence, and inter-service count synchronization.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LikeService {

    private final VideoLikeRepository videoLikeRepository;
    private final VideoServiceClient videoServiceClient;

    /**
     * Toggles the like state of a video for the specified user.
     * Persists or removes the like record in PostgreSQL and synchronizes likeCount with video-catalog-service.
     */
    @Transactional
    public LikeToggleResponse toggleLike(UUID userId, UUID videoId) {
        Optional<VideoLike> existingLike = videoLikeRepository.findByUserIdAndVideoId(userId, videoId);

        boolean isLiked;
        long updatedLikeCount = 0L;

        if (existingLike.isPresent()) {
            videoLikeRepository.delete(existingLike.get());
            isLiked = false;
            log.info("User id={} unliked video id={}", userId, videoId);

            try {
                ApiResponse<Long> response = videoServiceClient.adjustLikeCount(videoId, false);
                if (response != null && response.data() != null) {
                    updatedLikeCount = response.data();
                }
            } catch (Exception ex) {
                log.warn("Failed to synchronize decrement like count for video id={}: {}", videoId, ex.getMessage());
            }
        } else {
            VideoLike newLike = VideoLike.builder()
                    .userId(userId)
                    .videoId(videoId)
                    .build();
            videoLikeRepository.save(newLike);
            isLiked = true;
            log.info("User id={} liked video id={}", userId, videoId);

            try {
                ApiResponse<Long> response = videoServiceClient.adjustLikeCount(videoId, true);
                if (response != null && response.data() != null) {
                    updatedLikeCount = response.data();
                }
            } catch (Exception ex) {
                log.warn("Failed to synchronize increment like count for video id={}: {}", videoId, ex.getMessage());
            }
        }

        return new LikeToggleResponse(videoId, isLiked, updatedLikeCount);
    }

    /**
     * Retrieves whether a given user has liked a specific video.
     */
    @Transactional(readOnly = true)
    public LikeStatusResponse getLikeStatus(UUID userId, UUID videoId) {
        if (userId == null) {
            return new LikeStatusResponse(videoId, false);
        }
        boolean exists = videoLikeRepository.existsByUserIdAndVideoId(userId, videoId);
        return new LikeStatusResponse(videoId, exists);
    }
}
