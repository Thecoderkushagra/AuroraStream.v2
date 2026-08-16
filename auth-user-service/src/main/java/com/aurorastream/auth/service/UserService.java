package com.aurorastream.auth.service;

import com.aurorastream.auth.dto.request.ChangePasswordRequest;
import com.aurorastream.auth.dto.request.UpdateProfileRequest;
import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.UserRepository;
import com.aurorastream.common.exception.ResourceNotFoundException;
import com.aurorastream.common.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
    public org.springframework.data.domain.Page<UserProfileResponse> getAllUsersAdmin(org.springframework.data.domain.Pageable pageable) {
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
     * Admin: Updates role of a specific user.
     */
    @Transactional
    public void updateUserRole(UUID targetUserId, com.aurorastream.auth.entity.UserRole newRole) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));
        user.setRole(newRole);
        userRepository.save(user);
        log.info("ADMIN: Updated role of user {} to {}", targetUserId, newRole);
    }

    /**
     * Admin: Updates status of a specific user.
     */
    @Transactional
    public void updateUserStatus(UUID targetUserId, com.aurorastream.auth.entity.UserStatus newStatus) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));
        user.setStatus(newStatus);
        userRepository.save(user);
        log.info("ADMIN: Updated status of user {} to {}", targetUserId, newStatus);
    }
}
