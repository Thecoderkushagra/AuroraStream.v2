package com.aurorastream.auth.service;

import com.aurorastream.auth.dto.request.LoginRequest;
import com.aurorastream.auth.dto.request.RefreshTokenRequest;
import com.aurorastream.auth.dto.request.RegisterRequest;
import com.aurorastream.auth.dto.response.AuthResponse;
import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.dto.response.TokenRefreshResponse;
import com.aurorastream.auth.dto.response.UserProfileResponse;
import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.RefreshToken;
import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.entity.UserRole;
import com.aurorastream.auth.entity.UserStatus;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.RefreshTokenRepository;
import com.aurorastream.auth.repository.UserRepository;
import com.aurorastream.auth.security.JwtService;
import com.aurorastream.common.exception.ConflictException;
import com.aurorastream.common.exception.ForbiddenException;
import com.aurorastream.common.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/**
 * Core authentication service handling registration, credentials validation,
 * token rotation, and session management.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /**
     * Registers a new user and provisions their associated default channel profile.
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().toLowerCase().trim();
        String normalizedHandle = request.handle().toLowerCase().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email '" + request.email() + "' is already registered");
        }

        if (channelRepository.existsByHandle(normalizedHandle)) {
            throw new ConflictException("Channel handle '@" + request.handle() + "' is already in use");
        }

        User user = User.builder()
            .email(normalizedEmail)
            .passwordHash(passwordEncoder.encode(request.password()))
            .role(UserRole.VIEWER)
            .status(UserStatus.ACTIVE)
            .build();

        User savedUser = userRepository.save(user);

        Channel channel = Channel.builder()
            .userId(savedUser.getId())
            .handle(normalizedHandle)
            .name(request.name().trim())
            .subscriberCount(0L)
            .build();

        Channel savedChannel = channelRepository.save(channel);

        log.info("Successfully registered user id={} and channel id={}", savedUser.getId(), savedChannel.getId());

        String accessToken = jwtService.generateAccessToken(
            savedUser.getId(),
            savedUser.getEmail(),
            savedUser.getRole().name()
        );

        String refreshTokenStr = jwtService.generateRefreshToken();
        RefreshToken refreshToken = RefreshToken.builder()
            .userId(savedUser.getId())
            .token(refreshTokenStr)
            .revoked(false)
            .expiresAt(Instant.now().plusMillis(jwtService.getRefreshTokenExpirationMs()))
            .build();

        refreshTokenRepository.save(refreshToken);

        UserProfileResponse profile = getProfile(savedChannel, savedUser);

        return AuthResponse.of(accessToken, refreshTokenStr, jwtService.getAccessTokenExpirationMs(), profile);
    }

    private static UserProfileResponse getProfile(Channel savedChannel, User savedUser) {
        ChannelSummaryResponse channelSummary = new ChannelSummaryResponse(
            savedChannel.getId(),
            savedChannel.getUserId(),
            savedChannel.getHandle(),
            savedChannel.getName(),
            savedChannel.getAvatarUrl(),
            savedChannel.getSubscriberCount()
        );

        return new UserProfileResponse(
            savedUser.getId(),
            savedUser.getEmail(),
            savedUser.getRole(),
            savedUser.getStatus(),
            channelSummary,
            savedUser.getCreatedAt()
        );
    }

    /**
     * Authenticates an existing user and returns an issued access/refresh token pair.
     */
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().toLowerCase().trim();

        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ForbiddenException("User account is currently " + user.getStatus());
        }

        Channel channel = channelRepository.findByUserId(user.getId()).orElse(null);
        ChannelSummaryResponse channelSummary = channel != null ? new ChannelSummaryResponse(
            channel.getId(),
            channel.getUserId(),
            channel.getHandle(),
            channel.getName(),
            channel.getAvatarUrl(),
            channel.getSubscriberCount()
        ) : null;

        // Revoke prior active refresh tokens
        refreshTokenRepository.revokeAllByUserId(user.getId());

        String accessToken = jwtService.generateAccessToken(
            user.getId(),
            user.getEmail(),
            user.getRole().name()
        );

        String refreshTokenStr = jwtService.generateRefreshToken();
        RefreshToken refreshToken = RefreshToken.builder()
            .userId(user.getId())
            .token(refreshTokenStr)
            .revoked(false)
            .expiresAt(Instant.now().plusMillis(jwtService.getRefreshTokenExpirationMs()))
            .build();

        refreshTokenRepository.save(refreshToken);

        UserProfileResponse profile = new UserProfileResponse(
            user.getId(),
            user.getEmail(),
            user.getRole(),
            user.getStatus(),
            channelSummary,
            user.getCreatedAt()
        );

        log.info("User id={} successfully authenticated", user.getId());
        return AuthResponse.of(accessToken, refreshTokenStr, jwtService.getAccessTokenExpirationMs(), profile);
    }

    /**
     * Rotates refresh token and returns a newly generated token pair.
     */
    @Transactional
    public TokenRefreshResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenRepository.findByTokenAndRevokedFalse(request.refreshToken())
            .orElseThrow(() -> new UnauthorizedException("Invalid or revoked refresh token"));

        if (token.getExpiresAt().isBefore(Instant.now())) {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
            throw new UnauthorizedException("Refresh token has expired");
        }

        User user = userRepository.findById(token.getUserId())
            .orElseThrow(() -> new UnauthorizedException("User associated with refresh token not found"));

        if (user.getStatus() != UserStatus.ACTIVE) {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
            throw new ForbiddenException("User account is " + user.getStatus());
        }

        // Revoke current refresh token (one-time rotation guarantee)
        token.setRevoked(true);
        refreshTokenRepository.save(token);

        String newAccessToken = jwtService.generateAccessToken(
            user.getId(),
            user.getEmail(),
            user.getRole().name()
        );

        String newRefreshTokenStr = jwtService.generateRefreshToken();
        RefreshToken newRefreshToken = RefreshToken.builder()
            .userId(user.getId())
            .token(newRefreshTokenStr)
            .revoked(false)
            .expiresAt(Instant.now().plusMillis(jwtService.getRefreshTokenExpirationMs()))
            .build();

        refreshTokenRepository.save(newRefreshToken);

        log.info("Successfully rotated refresh token for user id={}", user.getId());
        return TokenRefreshResponse.of(newAccessToken, newRefreshTokenStr, jwtService.getAccessTokenExpirationMs());
    }

    /**
     * Logs out user by revoking all active refresh tokens.
     */
    @Transactional
    public void logout(UUID userId) {
        if (userId != null) {
            refreshTokenRepository.revokeAllByUserId(userId);
            log.info("Revoked all active refresh tokens for user id={}", userId);
        }
    }
}
