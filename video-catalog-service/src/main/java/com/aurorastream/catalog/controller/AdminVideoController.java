package com.aurorastream.catalog.controller;

import com.aurorastream.catalog.dto.response.VideoResponse;
import com.aurorastream.catalog.service.StudioVideoService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.exception.ForbiddenException;
import com.aurorastream.common.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Admin REST controller for content moderation and emergency video takedowns.
 */
@RestController
@RequestMapping("/api/v1/admin/videos")
@RequiredArgsConstructor
public class AdminVideoController {

    private final StudioVideoService studioVideoService;

    @GetMapping
    public ApiResponse<Page<VideoResponse>> getAllVideosAdmin(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestHeader(value = SecurityConstants.HEADER_USER_ROLES, required = false) String roles,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        verifyAdminAccess(userId, roles);
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<VideoResponse> response = studioVideoService.getAllVideosAdmin(pageRequest);
        return ApiResponse.success(response, "Admin video catalog retrieved successfully");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> takedownVideo(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestHeader(value = SecurityConstants.HEADER_USER_ROLES, required = false) String roles,
            @PathVariable("id") UUID id
    ) {
        verifyAdminAccess(userId, roles);
        studioVideoService.takedownVideoAdmin(id);
        return ApiResponse.success(null, "Video taken down successfully by admin");
    }

    private void verifyAdminAccess(UUID userId, String roles) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated admin context is required");
        }
        if (roles == null || (!roles.contains("ADMIN") && !roles.contains("MASTER_ADMIN"))) {
            throw new ForbiddenException("Administrative privileges are required for this action");
        }
    }
}
