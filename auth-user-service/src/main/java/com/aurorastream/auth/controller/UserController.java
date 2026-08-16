package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.request.ChangePasswordRequest;
import com.aurorastream.auth.dto.request.UpdateProfileRequest;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.service.UserService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for authenticated user profile operations.
 */
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> getCurrentUser(
            @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID userId) {
        UserProfileResponse profile = userService.getCurrentUserProfile(userId);
        return ApiResponse.success(profile, "User profile retrieved successfully");
    }

    @PutMapping("/profile")
    public ApiResponse<UserProfileResponse> updateProfile(
            @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID userId,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse updated = userService.updateProfile(userId, request);
        return ApiResponse.success(updated, "Profile updated successfully");
    }

    @PutMapping("/password")
    public ApiResponse<Void> changePassword(
            @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID userId,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(userId, request);
        return ApiResponse.success(null, "Password changed successfully");
    }
}
