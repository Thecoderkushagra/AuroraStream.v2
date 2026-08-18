package com.aurorastream.catalog.controller;

import com.aurorastream.catalog.dto.response.EnrichedVideoResponse;
import com.aurorastream.catalog.service.VideoCatalogService;
import com.aurorastream.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Public video catalog and metadata discovery controller with creator channel enrichment.
 */
@RestController
@RequestMapping("/api/v1/videos")
@RequiredArgsConstructor
public class VideoCatalogController {

    private final VideoCatalogService videoCatalogService;

    @GetMapping("/{id}")
    public ApiResponse<EnrichedVideoResponse> getVideoById(@PathVariable("id") UUID id) {
        EnrichedVideoResponse response = videoCatalogService.getEnrichedVideoById(id);
        return ApiResponse.success(response, "Video metadata retrieved successfully");
    }

    @PostMapping("/{id}/view")
    public ApiResponse<Long> recordView(@PathVariable("id") UUID id) {
        long currentViews = videoCatalogService.recordView(id);
        return ApiResponse.success(currentViews, "Video view recorded successfully");
    }

    @GetMapping("/channel/{channelId}")
    public ApiResponse<Page<EnrichedVideoResponse>> getVideosByChannel(
            @PathVariable("channelId") UUID channelId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageRequest = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        Page<EnrichedVideoResponse> response = videoCatalogService.getEnrichedVideosByChannel(channelId, pageRequest);
        return ApiResponse.success(response, "Channel videos retrieved successfully");
    }

    @GetMapping("/public")
    public ApiResponse<Page<EnrichedVideoResponse>> getPublicCatalog(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageRequest = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        Page<EnrichedVideoResponse> response = videoCatalogService.getEnrichedPublicCatalog(category, pageRequest);
        return ApiResponse.success(response, "Public video catalog feed retrieved successfully");
    }
}
