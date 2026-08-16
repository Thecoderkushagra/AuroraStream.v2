package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.request.LoginRequest;
import com.aurorastream.auth.dto.request.RefreshTokenRequest;
import com.aurorastream.auth.dto.request.RegisterRequest;
import com.aurorastream.auth.dto.response.AuthResponse;
import com.aurorastream.auth.dto.response.TokenRefreshResponse;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.service.AuthService;
import com.aurorastream.auth.service.UserService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for public authentication workflows.
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ApiResponse.success(response, "User account and default channel registered successfully");
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ApiResponse.success(response, "Login successful");
    }

    @PostMapping("/refresh")
    public ApiResponse<TokenRefreshResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        TokenRefreshResponse response = authService.refreshToken(request);
        return ApiResponse.success(response, "Tokens refreshed successfully");
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId) {
        authService.logout(userId);
        return ApiResponse.success(null, "Logged out successfully");
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> getCurrentUser(
            @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID userId) {
        UserProfileResponse profile = userService.getCurrentUserProfile(userId);
        return ApiResponse.success(profile, "Current user session retrieved successfully");
    }
}
