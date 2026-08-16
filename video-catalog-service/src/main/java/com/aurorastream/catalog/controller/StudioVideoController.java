package com.aurorastream.catalog.controller;

import com.aurorastream.catalog.dto.request.InitiateUploadRequest;
import com.aurorastream.catalog.dto.request.VideoMetadataRequest;
import com.aurorastream.catalog.dto.response.PresignedUploadResponse;
import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.service.StudioVideoService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.exception.UnauthorizedException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Creator studio REST controller for direct uploads and video asset lifecycle management.
 */
@RestController
@RequestMapping("/api/v1/studio/videos")
@RequiredArgsConstructor
public class StudioVideoController {

    private final StudioVideoService studioVideoService;

    @PostMapping("/presigned-upload")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PresignedUploadResponse> initiateUpload(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID channelId,
            @Valid @RequestBody InitiateUploadRequest request
    ) {
        if (channelId == null) {
            throw new UnauthorizedException("Authenticated user context is required to initiate upload");
        }
        PresignedUploadResponse response = studioVideoService.initiateUpload(channelId, request);
        return ApiResponse.success(response, "Presigned upload URL generated successfully");
    }

    @PostMapping("/{id}/metadata")
    public ApiResponse<VideoResponse> completeUploadAndSaveMetadata(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID channelId,
            @PathVariable("id") UUID id,
            @Valid @RequestBody VideoMetadataRequest request
    ) {
        if (channelId == null) {
            throw new UnauthorizedException("Authenticated user context is required to finalize video metadata");
        }
        VideoResponse response = studioVideoService.completeUploadAndSaveMetadata(channelId, id, request);
        return ApiResponse.success(response, "Video metadata saved and processing pipeline initiated");
    }

    @PutMapping("/{id}/metadata")
    public ApiResponse<VideoResponse> updateVideoMetadata(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID channelId,
            @PathVariable("id") UUID id,
            @Valid @RequestBody VideoMetadataRequest request
    ) {
        if (channelId == null) {
            throw new UnauthorizedException("Authenticated user context is required to update video metadata");
        }
        VideoResponse response = studioVideoService.completeUploadAndSaveMetadata(channelId, id, request);
        return ApiResponse.success(response, "Video metadata updated successfully");
    }

    @GetMapping
    public ApiResponse<Page<VideoResponse>> getChannelVideos(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID channelId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (channelId == null) {
            throw new UnauthorizedException("Authenticated user context is required to fetch studio videos");
        }
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<VideoResponse> response = studioVideoService.getChannelVideos(channelId, pageRequest);
        return ApiResponse.success(response, "Channel studio videos retrieved successfully");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteVideo(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID channelId,
            @PathVariable("id") UUID id
    ) {
        if (channelId == null) {
            throw new UnauthorizedException("Authenticated user context is required to delete video");
        }
        studioVideoService.deleteVideo(channelId, id);
        return ApiResponse.success(null, "Video deleted successfully");
    }
}
