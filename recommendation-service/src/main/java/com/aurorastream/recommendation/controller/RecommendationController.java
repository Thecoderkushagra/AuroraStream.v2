package com.aurorastream.recommendation.controller;

import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.recommendation.dto.response.RecommendedVideoResponse;
import com.aurorastream.recommendation.service.RecommendationEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Controller exposing personalized home feeds and related video ("Up Next") recommendations.
 */
@RestController
@RequestMapping("/api/v1/feed")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationEngineService recommendationEngineService;

    @GetMapping("/home")
    public ApiResponse<List<RecommendedVideoResponse>> getHomeFeed(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestParam(name = "limit", defaultValue = "20") int limit
    ) {
        List<RecommendedVideoResponse> feed = recommendationEngineService.getPersonalizedFeed(userId, limit);
        return ApiResponse.success(feed, "Personalized feed retrieved successfully");
    }

    @GetMapping("/related/{videoId}")
    public ApiResponse<List<RecommendedVideoResponse>> getRelatedVideos(
            @PathVariable("videoId") String videoId,
            @RequestParam(name = "limit", defaultValue = "10") int limit
    ) {
        List<RecommendedVideoResponse> related = recommendationEngineService.getRelatedVideos(videoId, limit);
        return ApiResponse.success(related, "Related videos retrieved successfully");
    }
}
