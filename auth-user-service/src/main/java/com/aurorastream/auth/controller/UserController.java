package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.service.UserService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for authenticated user operations.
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
}
