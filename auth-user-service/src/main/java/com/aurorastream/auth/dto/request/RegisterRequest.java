package com.aurorastream.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Registration request payload for creating a new user account and associated default channel.
 */
public record RegisterRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters long")
        String password,

        @NotBlank(message = "Channel name is required")
        @Size(min = 2, max = 100, message = "Channel name must be between 2 and 100 characters")
        String name,

        @NotBlank(message = "Channel handle is required")
        @Pattern(regexp = "^[a-zA-Z0-9_-]{3,50}$", message = "Handle must be 3-50 alphanumeric characters or hyphens/underscores")
        String handle
) {
}
