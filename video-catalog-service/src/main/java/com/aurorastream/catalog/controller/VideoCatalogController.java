package com.aurorastream.catalog.controller;

import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.service.VideoCatalogService;
import com.aurorastream.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Public video catalog and metadata discovery controller.
 */
@RestController
@RequestMapping("/api/v1/videos")
@RequiredArgsConstructor
public class VideoCatalogController {

    private final VideoCatalogService videoCatalogService;

    @GetMapping("/{id}")
    public ApiResponse<VideoResponse> getVideoById(@PathVariable("id") UUID id) {
        VideoResponse response = videoCatalogService.getVideoById(id);
        return ApiResponse.success(response, "Video metadata retrieved successfully");
    }

    @GetMapping("/channel/{channelId}")
    public ApiResponse<Page<VideoResponse>> getVideosByChannel(
            @PathVariable("channelId") UUID channelId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageRequest = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        Page<VideoResponse> response = videoCatalogService.getVideosByChannel(channelId, pageRequest);
        return ApiResponse.success(response, "Channel videos retrieved successfully");
    }
}
