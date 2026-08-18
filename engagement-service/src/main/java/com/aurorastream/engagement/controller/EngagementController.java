package com.aurorastream.engagement.controller;

import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.exception.UnauthorizedException;
import com.aurorastream.engagement.dto.request.PlaybackProgressRequest;
import com.aurorastream.engagement.dto.response.EnrichedMyListResponse;
import com.aurorastream.engagement.dto.response.EnrichedWatchHistoryResponse;
import com.aurorastream.engagement.dto.response.LikeStatusResponse;
import com.aurorastream.engagement.dto.response.LikeToggleResponse;
import com.aurorastream.engagement.dto.response.MyListToggleResponse;
import com.aurorastream.engagement.dto.response.ResumePointResponse;
import com.aurorastream.engagement.service.LikeService;
import com.aurorastream.engagement.service.MyListService;
import com.aurorastream.engagement.service.PlaybackProgressService;
import com.aurorastream.engagement.service.WatchHistoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller managing playback progress heartbeats, resume markers, watch history, MyList playlists, and video likes.
 */
@RestController
@RequestMapping("/api/v1/engagement")
@RequiredArgsConstructor
public class EngagementController {

    private final PlaybackProgressService playbackProgressService;
    private final WatchHistoryService watchHistoryService;
    private final MyListService myListService;
    private final LikeService likeService;

    @PostMapping("/progress")
    public ApiResponse<Void> recordProgress(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @Valid @RequestBody PlaybackProgressRequest request
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to record playback progress");
        }
        playbackProgressService.recordProgress(userId, request);
        return ApiResponse.success(null, "Playback progress recorded successfully");
    }

    @GetMapping("/resume/{videoId}")
    public ApiResponse<ResumePointResponse> getResumePoint(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @PathVariable UUID videoId
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to retrieve resume point");
        }
        ResumePointResponse response = playbackProgressService.getResumePoint(userId, videoId);
        return ApiResponse.success(response, "Resume point retrieved successfully");
    }

    @GetMapping("/history")
    public ApiResponse<Page<EnrichedWatchHistoryResponse>> getWatchHistory(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to retrieve watch history");
        }
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt"));
        Page<EnrichedWatchHistoryResponse> response = watchHistoryService.getUserWatchHistory(userId, pageRequest);
        return ApiResponse.success(response, "Watch history retrieved successfully");
    }

    @PostMapping("/my-list/{videoId}")
    public ApiResponse<MyListToggleResponse> toggleMyList(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @PathVariable UUID videoId
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to modify My List");
        }
        MyListToggleResponse response = myListService.toggleMyList(userId, videoId);
        String message = response.inList() ? "Added video to My List" : "Removed video from My List";
        return ApiResponse.success(response, message);
    }

    @GetMapping("/my-list")
    public ApiResponse<Page<EnrichedMyListResponse>> getMyList(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to retrieve My List");
        }
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<EnrichedMyListResponse> response = myListService.getUserMyList(userId, pageRequest);
        return ApiResponse.success(response, "My List retrieved successfully");
    }

    @PostMapping("/like/{videoId}")
    public ApiResponse<LikeToggleResponse> toggleLike(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @PathVariable UUID videoId
    ) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated user context is required to like videos");
        }
        LikeToggleResponse response = likeService.toggleLike(userId, videoId);
        String message = response.isLiked() ? "Video liked successfully" : "Video unliked successfully";
        return ApiResponse.success(response, message);
    }

    @GetMapping("/like/{videoId}")
    public ApiResponse<LikeStatusResponse> getLikeStatus(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @PathVariable UUID videoId
    ) {
        LikeStatusResponse response = likeService.getLikeStatus(userId, videoId);
        return ApiResponse.success(response, "Video like status retrieved successfully");
    }
}
