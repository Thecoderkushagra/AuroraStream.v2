package com.aurorastream.engagement.client;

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
 * Gracefully degrades watch history and MyList queries when video-catalog-service is unavailable.
 */
@Component
@Slf4j
public class VideoServiceClientFallbackFactory implements FallbackFactory<VideoServiceClient> {

    @Override
    public VideoServiceClient create(Throwable cause) {
        return new VideoServiceClient() {
            @Override
            public ApiResponse<Map<UUID, VideoSummaryResponse>> getVideosBatch(List<UUID> videoIds) {
                log.warn("VideoServiceClient degraded mode triggered. Cause: {}",
                        cause != null ? cause.getMessage() : "Unknown");
                return ApiResponse.success(Collections.emptyMap(), "Degraded mode: video metadata unavailable");
            }

            @Override
            public ApiResponse<Long> adjustLikeCount(UUID id, boolean increment) {
                log.warn("VideoServiceClient degraded mode for adjustLikeCount id={}. Cause: {}",
                        id, cause != null ? cause.getMessage() : "Unknown");
                return ApiResponse.success(0L, "Degraded mode: like adjustment delayed");
            }

            @Override
            public ApiResponse<Long> recordViewInternal(UUID id) {
                log.warn("VideoServiceClient degraded mode for recordViewInternal id={}. Cause: {}",
                        id, cause != null ? cause.getMessage() : "Unknown");
                return ApiResponse.success(0L, "Degraded mode: view record delayed");
            }
        };
    }
}
