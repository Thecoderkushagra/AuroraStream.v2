package com.aurorastream.auth.repository;

import com.aurorastream.auth.entity.User;
import com.aurorastream.auth.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for User entity operations.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRole(UserRole role);

    Optional<User> findFirstByRole(UserRole role);

    long countByRole(UserRole role);
}
