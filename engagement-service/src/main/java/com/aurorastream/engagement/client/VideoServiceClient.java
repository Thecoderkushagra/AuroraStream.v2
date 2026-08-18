package com.aurorastream.engagement.client;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.engagement.config.FeignClientSecurityConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Declarative OpenFeign client targeting video-catalog-service for batch video lookups and like/view mutations.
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

    @PostMapping("/{id}/like-adjust")
    ApiResponse<Long> adjustLikeCount(
            @PathVariable("id") UUID id,
            @RequestParam("increment") boolean increment
    );

    @PostMapping("/{id}/view")
    ApiResponse<Long> recordViewInternal(@PathVariable("id") UUID id);
}
