import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import { type ChannelProfile, type SubscribeResponse } from '@/types/channel';

/**
 * Service managing creator channel profiles and subscription toggling.
 */
export const channelService = {
  /**
   * Fetches public channel profile by channel UUID via GET /api/v1/channels/{id}.
   */
  async getChannelById(id: string): Promise<ChannelProfile> {
    const response = await apiClient.get<ApiResponse<ChannelProfile>>(`/api/v1/channels/${id}`);
    return response.data.data;
  },

  /**
   * Fetches public channel profile by handle via GET /api/v1/channels/handle/{handle}.
   */
  async getChannelByHandle(handle: string): Promise<ChannelProfile> {
    const response = await apiClient.get<ApiResponse<ChannelProfile>>(
      `/api/v1/channels/handle/${encodeURIComponent(handle)}`
    );
    return response.data.data;
  },

  /**
   * Toggles subscription state for a channel via POST /api/v1/channels/{id}/subscribe.
   */
  async toggleSubscription(channelId: string): Promise<SubscribeResponse> {
    const response = await apiClient.post<ApiResponse<SubscribeResponse>>(
      `/api/v1/channels/${channelId}/subscribe`
    );
    return response.data.data;
  },

  /**
   * Fetches channels the authenticated user is subscribed to via GET /api/v1/channels/subscriptions/me.
   */
  async getMySubscriptions(): Promise<ChannelProfile[]> {
    const response = await apiClient.get<ApiResponse<ChannelProfile[]>>(
      '/api/v1/channels/subscriptions/me'
    );
    return response.data.data || [];
  },

  /**
   * Fetches recommended creators via GET /api/v1/channels/recommended.
   */
  async getRecommendedChannels(): Promise<ChannelProfile[]> {
    const response = await apiClient.get<ApiResponse<ChannelProfile[]>>(
      '/api/v1/channels/recommended'
    );
    return response.data.data || [];
  },

  /**
   * Searches creators / channels by name or handle via GET /api/v1/channels/search.
   */
  async searchChannels(query?: string): Promise<ChannelProfile[]> {
    const response = await apiClient.get<ApiResponse<ChannelProfile[]>>(
      '/api/v1/channels/search',
      {
        params: { q: query || undefined },
      }
    );
    return response.data.data || [];
  },
};
