package com.aurorastream.auth.controller;

import com.aurorastream.auth.dto.request.ChannelUpdateRequest;
import com.aurorastream.auth.dto.response.ChannelResponse;
import com.aurorastream.auth.dto.response.SubscribeResponse;
import com.aurorastream.auth.service.ChannelService;
import com.aurorastream.common.constants.SecurityConstants;
import com.aurorastream.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for public channel profiles, channel metadata updates,
 * and subscription toggling.
 */
@RestController
@RequestMapping("/api/v1/channels")
@RequiredArgsConstructor
public class ChannelController {

    private final ChannelService channelService;

    @GetMapping("/{id}")
    public ApiResponse<ChannelResponse> getChannelById(
        @PathVariable UUID id,
        @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID currentUserId) {
        ChannelResponse channel = channelService.getChannelById(id, currentUserId);
        return ApiResponse.success(channel, "Channel profile retrieved successfully");
    }

    @GetMapping("/handle/{handle}")
    public ApiResponse<ChannelResponse> getChannelByHandle(
        @PathVariable String handle,
        @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID currentUserId) {
        ChannelResponse channel = channelService.getChannelByHandle(handle, currentUserId);
        return ApiResponse.success(channel, "Channel profile retrieved successfully");
    }

    @PutMapping("/me")
    public ApiResponse<ChannelResponse> updateMyChannel(
        @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID userId,
        @Valid @RequestBody ChannelUpdateRequest request) {
        ChannelResponse updated = channelService.updateChannel(userId, request);
        return ApiResponse.success(updated, "Channel profile updated successfully");
    }

    @GetMapping("/subscriptions/me")
    public ApiResponse<List<ChannelResponse>> getMySubscriptions(
        @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID currentUserId) {
        List<ChannelResponse> subscriptions = channelService.getSubscribedChannels(currentUserId);
        return ApiResponse.success(subscriptions, "Subscribed channels retrieved successfully");
    }

    @GetMapping("/recommended")
    public ApiResponse<List<ChannelResponse>> getRecommendedChannels(
        @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID currentUserId) {
        List<ChannelResponse> channels = channelService.getRecommendedChannels(currentUserId);
        return ApiResponse.success(channels, "Recommended channels retrieved successfully");
    }

    @GetMapping("/search")
    public ApiResponse<List<ChannelResponse>> searchChannels(
        @RequestParam(required = false) String q,
        @RequestHeader(value = SecurityConstants.HEADER_USER_ID, required = false) UUID currentUserId) {
        List<ChannelResponse> channels = channelService.searchChannels(q, currentUserId);
        return ApiResponse.success(channels, "Channels searched successfully");
    }

    @PostMapping("/{id}/subscribe")
    public ApiResponse<SubscribeResponse> toggleSubscription(
        @PathVariable UUID id,
        @RequestHeader(SecurityConstants.HEADER_USER_ID) UUID subscriberId) {
        SubscribeResponse response = channelService.toggleSubscription(subscriberId, id);
        String message = response.subscribed() ? "Subscribed to channel" : "Unsubscribed from channel";
        return ApiResponse.success(response, message);
    }
}
