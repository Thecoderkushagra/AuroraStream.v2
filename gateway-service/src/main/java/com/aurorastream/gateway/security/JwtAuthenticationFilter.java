package com.aurorastream.gateway.security;

import com.aurorastream.common.constants.SecurityConstants;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Global reactive filter performing edge authentication, JWT cryptographic validation,
 * token stripping, and context propagation (X-User-* headers) to downstream services.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    private final GatewayJwtService jwtService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    private static final List<String> PUBLIC_WHITELIST = List.of(
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/api/v1/auth/refresh",
            "/api/v1/videos/public",
            "/api/v1/videos/*/view",
            "/actuator/**",
            "/favicon.ico"
    );

    private static final List<String> OPTIONAL_AUTH_GET_PATHS = List.of(
            "/api/v1/channels/*",
            "/api/v1/channels/handle/*",
            "/api/v1/videos/*",
            "/api/v1/videos/channel/*",
            "/api/v1/engagement/like/*",
            "/api/v1/search/**",
            "/api/v1/feed/**"
    );

    @Override
    public int getOrder() {
        return -100; // High precedence before downstream routing
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        // 1. Extract Token (Header or Cookie)
        String token = extractToken(request);

        // 2. Check if route is strictly public whitelist and token is missing
        if (token == null && isWhitelisted(path)) {
            return chain.filter(injectTraceId(exchange));
        }

        // 3. Handle Optionally Authenticated GET routes
        if (token == null && isOptionalAuthGet(path, method)) {
            return chain.filter(injectTraceId(exchange));
        }

        // 4. If Token is Missing on Protected Route
        if (token == null) {
            log.warn("Unauthorized access attempt to protected route: {} [{}]", path, method);
            return writeErrorResponse(exchange, HttpStatus.UNAUTHORIZED, "Missing authorization token");
        }

        // 5. Validate Token Signature and Extract Claims
        try {
            Claims claims = jwtService.extractAllClaims(token);
            String userId = claims.getSubject();
            String email = claims.get("email", String.class);
            String role = claims.get("role", String.class);

            String traceId = request.getHeaders().getFirst(SecurityConstants.HEADER_TRACE_ID);
            if (traceId == null || traceId.isBlank()) {
                traceId = UUID.randomUUID().toString();
            }

            // 6. Mutate Downstream Request (Inject X-User-* and Strip Authorization)
            String finalTraceId = traceId;
            ServerHttpRequest mutatedRequest = request.mutate()
                    .header(SecurityConstants.HEADER_USER_ID, userId)
                    .header(SecurityConstants.HEADER_USER_EMAIL, email != null ? email : "")
                    .header(SecurityConstants.HEADER_USER_ROLES, role != null ? role : "")
                    .header(SecurityConstants.HEADER_TRACE_ID, finalTraceId)
                    .headers(httpHeaders -> httpHeaders.remove(HttpHeaders.AUTHORIZATION))
                    .build();

            log.debug("Propagated verified identity for user={} to {}", userId, path);
            return chain.filter(exchange.mutate().request(mutatedRequest).build());

        } catch (JwtException | IllegalArgumentException ex) {
            log.warn("Invalid or expired JWT token for route {}: {}", path, ex.getMessage());
            return writeErrorResponse(exchange, HttpStatus.UNAUTHORIZED, "Invalid or expired authorization token");
        }
    }

    private boolean isWhitelisted(String path) {
        return PUBLIC_WHITELIST.stream().anyMatch(pattern -> pathMatcher.match(pattern, path));
    }

    private boolean isOptionalAuthGet(String path, HttpMethod method) {
        if (!HttpMethod.GET.equals(method)) {
            return false;
        }
        return OPTIONAL_AUTH_GET_PATHS.stream().anyMatch(pattern -> pathMatcher.match(pattern, path));
    }

    private String extractToken(ServerHttpRequest request) {
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authHeader.substring(7).trim();
        }

        HttpCookie jwtAccessCookie = request.getCookies().getFirst("jwt_access");
        if (jwtAccessCookie != null && !jwtAccessCookie.getValue().isBlank()) {
            return jwtAccessCookie.getValue();
        }

        HttpCookie authCookie = request.getCookies().getFirst("AUTH-TOKEN");
        if (authCookie != null && !authCookie.getValue().isBlank()) {
            return authCookie.getValue();
        }

        HttpCookie accessTokenCookie = request.getCookies().getFirst("accessToken");
        if (accessTokenCookie != null && !accessTokenCookie.getValue().isBlank()) {
            return accessTokenCookie.getValue();
        }

        return null;
    }

    private ServerWebExchange injectTraceId(ServerWebExchange exchange) {
        ServerHttpRequest request = exchange.getRequest();
        String traceId = request.getHeaders().getFirst(SecurityConstants.HEADER_TRACE_ID);
        if (traceId == null || traceId.isBlank()) {
            traceId = UUID.randomUUID().toString();
            ServerHttpRequest mutated = request.mutate()
                    .header(SecurityConstants.HEADER_TRACE_ID, traceId)
                    .build();
            return exchange.mutate().request(mutated).build();
        }
        return exchange;
    }

    private Mono<Void> writeErrorResponse(ServerWebExchange exchange, HttpStatus status, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> errorPayload = Map.of(
                "success", false,
                "message", message,
                "data", Map.of(
                        "errorCode", "UNAUTHORIZED",
                        "message", message,
                        "timestamp", LocalDateTime.now().toString()
                ),
                "timestamp", LocalDateTime.now().toString()
        );

        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(errorPayload);
        } catch (JsonProcessingException e) {
            bytes = ("{\"success\":false,\"message\":\"" + message + "\"}").getBytes(StandardCharsets.UTF_8);
        }

        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }
}
