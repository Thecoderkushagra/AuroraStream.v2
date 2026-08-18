import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import { type Page } from '@/types/video';
import {
  type PlaybackProgressRequest,
  type ResumePointResponse,
  type EnrichedWatchHistoryResponse,
  type EnrichedMyListResponse,
  type MyListToggleResponse,
  type LikeToggleResponse,
  type LikeStatusResponse,
} from '@/types/engagement';

/**
 * Service managing real-time playback progress, resume markers, watch history, MyList bookmarks, and video likes.
 */
export const engagementService = {
  /**
   * Emits a high-throughput playback progress heartbeat via POST /api/v1/engagement/progress.
   */
  async recordProgress(data: PlaybackProgressRequest): Promise<void> {
    await apiClient.post<ApiResponse<void>>('/api/v1/engagement/progress', data);
  },

  /**
   * Retrieves the latest playback resume point via GET /api/v1/engagement/resume/{videoId}.
   */
  async getResumePoint(videoId: string): Promise<ResumePointResponse> {
    const response = await apiClient.get<ApiResponse<ResumePointResponse>>(
      `/api/v1/engagement/resume/${videoId}`
    );
    return response.data.data;
  },

  /**
   * Retrieves user's watch history via GET /api/v1/engagement/history.
   */
  async getWatchHistory(page = 0, size = 20): Promise<Page<EnrichedWatchHistoryResponse>> {
    const response = await apiClient.get<ApiResponse<Page<EnrichedWatchHistoryResponse>>>(
      '/api/v1/engagement/history',
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Toggles video bookmark in user's saved list via POST /api/v1/engagement/my-list/{videoId}.
   */
  async toggleMyList(videoId: string): Promise<MyListToggleResponse> {
    const response = await apiClient.post<ApiResponse<MyListToggleResponse>>(
      `/api/v1/engagement/my-list/${videoId}`
    );
    return response.data.data;
  },

  /**
   * Retrieves user's saved playlist via GET /api/v1/engagement/my-list.
   */
  async getMyList(page = 0, size = 20): Promise<Page<EnrichedMyListResponse>> {
    const response = await apiClient.get<ApiResponse<Page<EnrichedMyListResponse>>>(
      '/api/v1/engagement/my-list',
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Toggles like state on a video via POST /api/v1/engagement/like/{videoId}.
   */
  async toggleLike(videoId: string): Promise<LikeToggleResponse> {
    const response = await apiClient.post<ApiResponse<LikeToggleResponse>>(
      `/api/v1/engagement/like/${videoId}`
    );
    return response.data.data;
  },

  /**
   * Fetches like status of a video for the current user via GET /api/v1/engagement/like/{videoId}.
   */
  async getLikeStatus(videoId: string): Promise<LikeStatusResponse> {
    const response = await apiClient.get<ApiResponse<LikeStatusResponse>>(
      `/api/v1/engagement/like/${videoId}`
    );
    return response.data.data;
  },
};
