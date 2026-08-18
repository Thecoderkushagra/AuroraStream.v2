import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import {
  type EnrichedVideoResponse,
  type RecommendedVideoResponse,
  type Page,
} from '@/types/video';

/**
 * Catalog and recommendation discovery service.
 */
export const catalogService = {
  /**
   * Fetches paginated public video catalog from video-catalog-service with optional category filter.
   */
  async getPublicCatalog(page = 0, size = 12, category?: string): Promise<Page<EnrichedVideoResponse>> {
    const response = await apiClient.get<ApiResponse<Page<EnrichedVideoResponse>>>(
      '/api/v1/videos/public',
      {
        params: {
          page,
          size,
          category: category && category.toLowerCase() !== 'all' ? category : undefined,
        },
      }
    );
    return response.data.data;
  },

  /**
   * Fetches personalized or cold-start recommendations from recommendation-service.
   */
  async getHomeFeed(limit = 12): Promise<RecommendedVideoResponse[]> {
    const response = await apiClient.get<ApiResponse<RecommendedVideoResponse[]>>(
      '/api/v1/feed/home',
      {
        params: { limit },
      }
    );
    return response.data.data;
  },

  /**
   * Fetches related videos recommendation ("Up Next") via GET /api/v1/feed/related/{videoId}.
   */
  async getRelatedVideos(videoId: string, limit = 10): Promise<RecommendedVideoResponse[]> {
    const response = await apiClient.get<ApiResponse<RecommendedVideoResponse[]>>(
      `/api/v1/feed/related/${videoId}`,
      {
        params: { limit },
      }
    );
    return response.data.data;
  },

  /**
   * Fetches enriched video details by ID.
   */
  async getVideoById(id: string): Promise<EnrichedVideoResponse> {
    const response = await apiClient.get<ApiResponse<EnrichedVideoResponse>>(
      `/api/v1/videos/${id}`
    );
    return response.data.data;
  },

  /**
   * Fetches paginated public videos published by a creator channel.
   */
  async getVideosByChannel(channelId: string, page = 0, size = 12): Promise<Page<EnrichedVideoResponse>> {
    const response = await apiClient.get<ApiResponse<Page<EnrichedVideoResponse>>>(
      `/api/v1/videos/channel/${channelId}`,
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Atomically records a view for the video stream.
   */
  async recordView(videoId: string): Promise<number> {
    const response = await apiClient.post<ApiResponse<number>>(`/api/v1/videos/${videoId}/view`);
    return response.data.data;
  },
};

