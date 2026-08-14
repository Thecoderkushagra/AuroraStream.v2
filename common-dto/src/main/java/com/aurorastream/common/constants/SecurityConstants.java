package com.aurorastream.common.constants;

/**
 * Universal security and header constants for AuroraStream.v2 microservices.
 * Defines standardized identity and correlation headers injected by the API Gateway.
 */
public final class SecurityConstants {

    private SecurityConstants() {
        // Prevent direct instantiation
    }

    public static final String HEADER_USER_ID = "X-User-Id";
    public static final String HEADER_USER_EMAIL = "X-User-Email";
    public static final String HEADER_USER_ROLES = "X-User-Roles";
    public static final String HEADER_TRACE_ID = "X-Trace-Id";
}
