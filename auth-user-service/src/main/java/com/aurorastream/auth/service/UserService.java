package com.aurorastream.auth.service;

import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.UserRepository;
import com.aurorastream.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
}
