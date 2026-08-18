package com.aurorastream.auth.service;

import com.aurorastream.auth.dto.request.ChangePasswordRequest;
import com.aurorastream.auth.dto.request.UpdateProfileRequest;
import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.entity.UserRole;
import com.aurorastream.auth.entity.UserStatus;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.UserRepository;
import com.aurorastream.common.exception.ForbiddenException;
import com.aurorastream.common.exception.ResourceNotFoundException;
import com.aurorastream.common.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Service for user profile retrieval and management.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Retrieves the profile and associated channel details for a specified user ID.
     */
    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Channel channel = channelRepository.findByUserId(user.getId()).orElse(null);

        ChannelSummaryResponse channelSummary = channel != null ? new ChannelSummaryResponse(
                channel.getId(),
                channel.getUserId(),
                channel.getHandle(),
                channel.getName(),
                channel.getAvatarUrl(),
                channel.getSubscriberCount()
        ) : null;

        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                channelSummary,
                user.getCreatedAt()
        );
    }

    /**
     * Updates profile name and channel avatar for the specified user ID.
     */
    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Channel channel = channelRepository.findByUserId(user.getId()).orElse(null);
        if (channel != null) {
            if (request.name() != null && !request.name().isBlank()) {
                channel.setName(request.name().trim());
            }
            if (request.avatarUrl() != null) {
                channel.setAvatarUrl(request.avatarUrl().trim());
            }
            channelRepository.save(channel);
        }

        return getCurrentUserProfile(userId);
    }

    /**
     * Changes user password after validating existing password hash.
     */
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Current password does not match");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        log.info("Password successfully changed for user {}", userId);
    }

    /**
     * Admin: Retrieves all users with channel details and pagination.
     */
    @Transactional(readOnly = true)
    public Page<UserProfileResponse> getAllUsersAdmin(Pageable pageable) {
        return userRepository.findAll(pageable).map(user -> {
            Channel channel = channelRepository.findByUserId(user.getId()).orElse(null);
            ChannelSummaryResponse channelSummary = channel != null ? new ChannelSummaryResponse(
                    channel.getId(),
                    channel.getUserId(),
                    channel.getHandle(),
                    channel.getName(),
                    channel.getAvatarUrl(),
                    channel.getSubscriberCount()
            ) : null;

            return new UserProfileResponse(
                    user.getId(),
                    user.getEmail(),
                    user.getRole(),
                    user.getStatus(),
                    channelSummary,
                    user.getCreatedAt()
            );
        });
    }

    /**
     * Admin: Updates role of a specific user with strict RBAC hierarchy checks.
     */
    @Transactional
    public void updateUserRole(UUID targetUserId, UserRole newRole, String callerRoles, UUID callerId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));

        UserRole previousRole = user.getRole();
        boolean isCallerMasterAdmin = callerRoles != null && callerRoles.contains("MASTER_ADMIN");

        // 1. Privilege Escalation Rule: Only MASTER_ADMIN can grant administrative roles (ADMIN / MASTER_ADMIN)
        if ((newRole == UserRole.ADMIN || newRole == UserRole.MASTER_ADMIN) && !isCallerMasterAdmin) {
            throw new ForbiddenException("Forbidden: Only MASTER_ADMIN can grant administrative privileges");
        }

        // 2. Target Protection Rule: If target is MASTER_ADMIN, only MASTER_ADMIN can modify their role
        if (previousRole == UserRole.MASTER_ADMIN && !isCallerMasterAdmin) {
            throw new ForbiddenException("Forbidden: Only MASTER_ADMIN can modify a MASTER_ADMIN account");
        }

        // 3. Target Protection Rule: Standard ADMIN cannot demote another ADMIN
        if (previousRole == UserRole.ADMIN && !isCallerMasterAdmin && !targetUserId.equals(callerId)) {
            throw new ForbiddenException("Forbidden: Standard ADMIN cannot demote another ADMIN account");
        }

        // 4. Self-Demotion Rule: Sole remaining MASTER_ADMIN cannot demote themselves
        if (previousRole == UserRole.MASTER_ADMIN && newRole != UserRole.MASTER_ADMIN) {
            long masterAdminCount = userRepository.countByRole(UserRole.MASTER_ADMIN);
            if (masterAdminCount <= 1) {
                throw new ForbiddenException("Forbidden: Cannot demote the sole remaining MASTER_ADMIN account");
            }
        }

        user.setRole(newRole);
        userRepository.save(user);
        log.info("🛡️ User [{}] role changed from [{}] to [{}] by caller [{}]", targetUserId, previousRole, newRole, callerId);
    }

    /**
     * Admin: Updates status of a specific user with target protection rules.
     */
    @Transactional
    public void updateUserStatus(UUID targetUserId, UserStatus newStatus, String callerRoles, UUID callerId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));

        boolean isCallerMasterAdmin = callerRoles != null && callerRoles.contains("MASTER_ADMIN");

        // 1. Target Protection Rule: Standard ADMIN cannot suspend/modify another ADMIN or MASTER_ADMIN
        if ((user.getRole() == UserRole.ADMIN || user.getRole() == UserRole.MASTER_ADMIN) && !isCallerMasterAdmin) {
            throw new ForbiddenException("Forbidden: Only MASTER_ADMIN can modify the status of administrative accounts");
        }

        // 2. Self-Suspension Rule: MASTER_ADMIN cannot suspend their own account
        if (user.getRole() == UserRole.MASTER_ADMIN && targetUserId.equals(callerId) && newStatus != UserStatus.ACTIVE) {
            throw new ForbiddenException("Forbidden: Cannot suspend your own MASTER_ADMIN account");
        }

        user.setStatus(newStatus);
        userRepository.save(user);
        log.info("🛡️ User [{}] status changed to [{}] by caller [{}]", targetUserId, newStatus, callerId);
    }
}
