package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.response.ChannelSummaryResponse;
import com.aurorastream.auth.service.ChannelService;
import com.aurorastream.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Internal REST controller consumed by downstream microservices (via OpenFeign).
 * Provides batch channel lookup to prevent N+1 query cascades.
 */
@RestController
@RequestMapping("/internal/v1/channels")
@RequiredArgsConstructor
public class InternalChannelController {

    private final ChannelService channelService;

    @PostMapping("/batch")
    public ApiResponse<Map<UUID, ChannelSummaryResponse>> getChannelsBatch(@RequestBody List<UUID> channelIds) {
        Map<UUID, ChannelSummaryResponse> batch = channelService.getChannelsBatch(channelIds);
        return ApiResponse.success(batch, "Batch channel metadata retrieved successfully");
    }
}
