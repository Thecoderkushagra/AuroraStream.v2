import axios from 'axios';
import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import { type Page } from '@/types/video';
import {
  type PresignedUploadRequest,
  type PresignedUploadResponse,
  type VideoMetadataRequest,
  type StudioVideoItem,
} from '@/types/studio';

/**
 * Service managing Creator Studio workflows, direct-to-S3 presigned uploads,
 * metadata finalization, and video library management.
 */
export const studioService = {
  /**
   * Generates direct presigned S3 PUT URL via POST /api/v1/studio/videos/presigned-upload.
   */
  async getPresignedUploadUrl(data: PresignedUploadRequest): Promise<PresignedUploadResponse> {
    const response = await apiClient.post<ApiResponse<PresignedUploadResponse>>(
      '/api/v1/studio/videos/presigned-upload',
      data
    );
    return response.data.data;
  },

  /**
   * Uploads raw binary file directly to S3 / MinIO via HTTP PUT, bypassing backend JVM proxying.
   */
  async uploadFileToPresignedUrl(
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<void> {
    await axios.put(uploadUrl, file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });
  },

  /**
   * Finalizes video metadata and dispatches Kafka transcoding job via PUT /api/v1/studio/videos/{videoId}/metadata.
   */
  async updateVideoMetadata(
    videoId: string,
    metadata: VideoMetadataRequest
  ): Promise<StudioVideoItem> {
    const response = await apiClient.put<ApiResponse<StudioVideoItem>>(
      `/api/v1/studio/videos/${videoId}/metadata`,
      metadata
    );
    return response.data.data;
  },

  /**
   * Fetches paginated creator studio videos via GET /api/v1/studio/videos.
   */
  async getChannelVideos(page = 0, size = 20): Promise<Page<StudioVideoItem>> {
    const response = await apiClient.get<ApiResponse<Page<StudioVideoItem>>>(
      '/api/v1/studio/videos',
      {
        params: { page, size },
      }
    );
    return response.data.data;
  },

  /**
   * Deletes a creator video from catalog via DELETE /api/v1/studio/videos/{videoId}.
   */
  async deleteVideo(videoId: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/api/v1/studio/videos/${videoId}`);
  },
};
