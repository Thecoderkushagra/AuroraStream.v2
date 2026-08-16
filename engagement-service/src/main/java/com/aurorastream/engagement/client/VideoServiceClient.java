package com.aurorastream.engagement.client;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.engagement.config.FeignClientSecurityConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Declarative OpenFeign client targeting video-catalog-service for batch video lookups.
 */
@FeignClient(
        name = "video-catalog-service",
        path = "/internal/v1/videos",
        configuration = FeignClientSecurityConfig.class,
        fallbackFactory = VideoServiceClientFallbackFactory.class
)
public interface VideoServiceClient {

    @PostMapping("/batch")
    ApiResponse<Map<UUID, VideoSummaryResponse>> getVideosBatch(@RequestBody List<UUID> videoIds);
}
