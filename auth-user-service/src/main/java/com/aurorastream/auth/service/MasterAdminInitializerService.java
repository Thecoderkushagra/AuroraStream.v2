package com.aurorastream.auth.service;

import com.aurorastream.auth.entity.Channel;
import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.entity.UserRole;
import com.aurorastream.auth.entity.UserStatus;
import com.aurorastream.auth.repository.ChannelRepository;
import com.aurorastream.auth.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Automated bootstrap service provisioning the initial MASTER_ADMIN super-user
 * and creator channel on pristine database deployments.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MasterAdminInitializerService {

    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${aurora.bootstrap-admin.enabled:true}")
    private boolean enabled;

    @Value("${aurora.bootstrap-admin.email:admin@aurora.stream}")
    private String adminEmail;

    @Value("${aurora.bootstrap-admin.password:AdminPassword123!}")
    private String adminPassword;

    @Value("${aurora.bootstrap-admin.name:Master Administrator}")
    private String adminName;

    @Value("${aurora.bootstrap-admin.handle:masteradmin}")
    private String adminHandle;

    @PostConstruct
    @Transactional
    public void initMasterAdmin() {
        if (!enabled) {
            log.info("⏩ [BOOTSTRAP] Master admin initialization disabled by configuration.");
            return;
        }

        try {
            String normalizedEmail = adminEmail.toLowerCase().trim();
            String normalizedHandle = adminHandle.toLowerCase().replaceAll("[^a-z0-9_.-]", "").trim();

            Optional<User> existingByEmail = userRepository.findByEmail(normalizedEmail);
            Optional<User> existingByRole = userRepository.findFirstByRole(UserRole.MASTER_ADMIN);

            if (existingByEmail.isPresent()) {
                log.info("👑 MASTER_ADMIN account already exists ({}), skipping initial bootstrap.", existingByEmail.get().getEmail());
                return;
            }

            // 1. Create and persist Master Admin User
            User adminUser = User.builder()
                    .email(normalizedEmail)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .role(UserRole.MASTER_ADMIN)
                    .status(UserStatus.ACTIVE)
                    .build();

            User savedAdmin = userRepository.save(adminUser);

            // 2. Create and persist corresponding Admin Creator Channel
            if (!channelRepository.existsByUserId(savedAdmin.getId())) {
                Channel adminChannel = Channel.builder()
                        .userId(savedAdmin.getId())
                        .handle(normalizedHandle)
                        .name(adminName.trim())
                        .description("AuroraStream Platform Master Administrator Channel")
                        .subscriberCount(0L)
                        .build();

                channelRepository.save(adminChannel);
            }

            log.info("==================================================================");
            log.info("👑 [BOOTSTRAP] Initial MASTER_ADMIN successfully provisioned!");
            log.info("   Email:  {}", normalizedEmail);
            log.info("   Handle: @{}", normalizedHandle);
            log.info("   Role:   MASTER_ADMIN");
            log.info("   Status: ACTIVE");
            log.info("==================================================================");

        } catch (Exception ex) {
            log.error("⚠️ [BOOTSTRAP] Failed to bootstrap initial MASTER_ADMIN account: {}", ex.getMessage(), ex);
        }
    }
}
