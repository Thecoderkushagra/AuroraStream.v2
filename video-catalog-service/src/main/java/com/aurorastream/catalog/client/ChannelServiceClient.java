package com.aurorastream.catalog.client;

import com.aurorastream.catalog.config.FeignClientSecurityConfig;
import com.aurorastream.common.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Declarative OpenFeign client communicating with auth-user-service for batch creator channel lookups.
 */
@FeignClient(
    name = "auth-user-service",
    path = "/internal/v1/channels",
    configuration = FeignClientSecurityConfig.class,
    fallbackFactory = ChannelServiceClientFallbackFactory.class
)
public interface ChannelServiceClient {

    @PostMapping("/batch")
    ApiResponse<Map<UUID, ChannelSummaryResponse>> getChannelsBatch(@RequestBody List<UUID> channelIds);
}
