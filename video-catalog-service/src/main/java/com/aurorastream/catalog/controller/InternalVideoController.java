package com.aurorastream.catalog.controller;

import com.aurorastream.catalog.dto.response.VideoSummaryResponse;
import com.aurorastream.catalog.service.VideoCatalogService;
import com.aurorastream.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Internal high-performance controller for inter-service OpenFeign video metadata lookups.
 * Eliminates N+1 cascading network calls by providing single-hop batch resolution.
 */
@RestController
@RequestMapping("/internal/v1/videos")
@RequiredArgsConstructor
public class InternalVideoController {

    private final VideoCatalogService videoCatalogService;

    @PostMapping("/batch")
    public ApiResponse<Map<UUID, VideoSummaryResponse>> getVideosBatch(@RequestBody List<UUID> videoIds) {
        Map<UUID, VideoSummaryResponse> result = videoCatalogService.getVideosBatch(videoIds);
        return ApiResponse.success(result, "Batch video metadata retrieved successfully");
    }

    @PostMapping("/{id}/like-adjust")
    public ApiResponse<Long> adjustLikeCount(
            @PathVariable("id") UUID id,
            @RequestParam("increment") boolean increment
    ) {
        long currentLikes = videoCatalogService.adjustLikeCount(id, increment);
        return ApiResponse.success(currentLikes, "Video like count adjusted successfully");
    }

    @PostMapping("/{id}/view")
    public ApiResponse<Long> recordViewInternal(@PathVariable("id") UUID id) {
        long currentViews = videoCatalogService.recordView(id);
        return ApiResponse.success(currentViews, "Video view recorded successfully");
    }
}
