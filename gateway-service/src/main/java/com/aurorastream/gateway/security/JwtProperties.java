package com.aurorastream.gateway.security;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * JWT secret configuration properties for the API Gateway edge authenticator.
 */
@Configuration
@ConfigurationProperties(prefix = "application.jwt")
@Getter
@Setter
public class JwtProperties {

    private String secretKey = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
}
