package com.aurorastream.recommendation.client;

import com.aurorastream.common.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Resilience4j fallback factory for VideoServiceClient.
 * Returns empty metadata map on circuit opening or service failure.
 */
@Component
@Slf4j
public class VideoServiceClientFallbackFactory implements FallbackFactory<VideoServiceClient> {

    @Override
    public VideoServiceClient create(Throwable cause) {
        return new VideoServiceClient() {
            @Override
            public ApiResponse<Map<UUID, VideoSummaryResponse>> getVideosBatch(List<UUID> videoIds) {
                log.warn("Fallback triggered for VideoServiceClient.getVideosBatch: {}", cause.getMessage());
                return ApiResponse.success(Collections.emptyMap(), "Fallback video metadata returned");
            }
        };
    }
}
