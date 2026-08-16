package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.request.UpdateUserRoleRequest;
import com.aurorastream.auth.dto.request.UpdateUserStatusRequest;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.service.UserService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.exception.ForbiddenException;
import com.aurorastream.common.exception.UnauthorizedException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Admin REST controller for user account and role management.
 */
@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserService userService;

    @GetMapping
    public ApiResponse<Page<UserProfileResponse>> getAllUsers(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestHeader(value = SecurityConstants.HEADER_USER_ROLES, required = false) String roles,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        verifyAdminAccess(userId, roles);
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<UserProfileResponse> response = userService.getAllUsersAdmin(pageRequest);
        return ApiResponse.success(response, "Admin user list retrieved successfully");
    }

    @PutMapping("/{id}/role")
    public ApiResponse<Void> updateUserRole(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestHeader(value = SecurityConstants.HEADER_USER_ROLES, required = false) String roles,
            @PathVariable("id") UUID targetUserId,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        verifyAdminAccess(userId, roles);
        if ((request.role() == com.aurorastream.auth.entity.UserRole.ADMIN || request.role() == com.aurorastream.auth.entity.UserRole.MASTER_ADMIN) && !isMasterAdmin(roles)) {
            throw new ForbiddenException("Forbidden: Only MASTER_ADMIN can grant administrative privileges");
        }
        userService.updateUserRole(targetUserId, request.role(), roles, userId);
        return ApiResponse.success(null, "User role updated successfully");
    }

    @PutMapping("/{id}/status")
    public ApiResponse<Void> updateUserStatus(
            @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID userId,
            @RequestHeader(value = SecurityConstants.HEADER_USER_ROLES, required = false) String roles,
            @PathVariable("id") UUID targetUserId,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        verifyAdminAccess(userId, roles);
        userService.updateUserStatus(targetUserId, request.status(), roles, userId);
        return ApiResponse.success(null, "User status updated successfully");
    }

    private void verifyAdminAccess(UUID userId, String roles) {
        if (userId == null) {
            throw new UnauthorizedException("Authenticated admin context is required");
        }
        if (roles == null || (!roles.contains("ADMIN") && !roles.contains("MASTER_ADMIN"))) {
            throw new ForbiddenException("Administrative privileges are required for this action");
        }
    }

    private boolean isMasterAdmin(String roles) {
        return roles != null && roles.contains("MASTER_ADMIN");
    }
}
