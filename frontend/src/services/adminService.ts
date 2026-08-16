import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import { type Page } from '@/types/video';
import { type UserRole, type UserStatus } from '@/types/auth';
import { type AdminUserListItem } from '@/types/admin';
import { type StudioVideoItem } from '@/types/studio';

/**
 * Admin service managing user role assignments, account statuses, and global content moderation.
 */
export const adminService = {
  /**
   * Fetches paginated user list via GET /api/v1/admin/users.
   */
  async getAllUsers(page = 0, size = 20): Promise<Page<AdminUserListItem>> {
    const response = await apiClient.get<ApiResponse<Page<AdminUserListItem>>>(
      '/api/v1/admin/users',
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Updates user role via PUT /api/v1/admin/users/{userId}/role.
   */
  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    await apiClient.put<ApiResponse<void>>(`/api/v1/admin/users/${userId}/role`, {
      role,
    });
  },

  /**
   * Updates user account status via PUT /api/v1/admin/users/{userId}/status.
   */
  async updateUserStatus(userId: string, status: UserStatus): Promise<void> {
    await apiClient.put<ApiResponse<void>>(`/api/v1/admin/users/${userId}/status`, {
      status,
    });
  },

  /**
   * Fetches all platform videos for content moderation via GET /api/v1/admin/videos.
   */
  async getAllVideos(page = 0, size = 20): Promise<Page<StudioVideoItem>> {
    const response = await apiClient.get<ApiResponse<Page<StudioVideoItem>>>(
      '/api/v1/admin/videos',
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Performs an emergency video takedown via DELETE /api/v1/admin/videos/{videoId}.
   */
  async takedownVideo(videoId: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/api/v1/admin/videos/${videoId}`);
  },
};
