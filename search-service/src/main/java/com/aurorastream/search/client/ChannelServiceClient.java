package com.aurorastream.search.client;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.search.config.FeignClientSecurityConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Declarative OpenFeign client targeting auth-user-service for creator channel metadata.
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
