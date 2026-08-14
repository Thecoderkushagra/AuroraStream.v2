package com.aurorastream.auth.security;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * JWT configuration properties bound from application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "application.jwt")
@Getter
@Setter
public class JwtProperties {

    private String secretKey = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private long accessTokenExpirationMs = 900000L; // 15 minutes
    private long refreshTokenExpirationMs = 604800000L; // 7 days
}
