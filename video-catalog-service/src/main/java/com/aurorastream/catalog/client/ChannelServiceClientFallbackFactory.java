package com.aurorastream.catalog.client;

import com.aurorastream.common.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Resilience4j fallback factory for ChannelServiceClient.
 * Gracefully degrades cross-service metadata enrichment when auth-user-service is unreachable or circuit is open.
 */
@Component
@Slf4j
public class ChannelServiceClientFallbackFactory implements FallbackFactory<ChannelServiceClient> {

    @Override
    public ChannelServiceClient create(Throwable cause) {
        return new ChannelServiceClient() {
            @Override
            public ApiResponse<Map<UUID, ChannelSummaryResponse>> getChannelsBatch(List<UUID> channelIds) {
                log.warn("ChannelServiceClient degraded mode triggered. Circuit breaker open or service unreachable. Cause: {}",
                    cause != null ? cause.getMessage() : "Unknown");
                return ApiResponse.success(Collections.emptyMap(), "Degraded mode: channel metadata unavailable");
            }
        };
    }
}
