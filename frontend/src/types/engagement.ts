import { type VideoSummaryResponse } from './video';

export interface PlaybackProgressRequest {
  videoId: string;
  positionSeconds: number;
  durationSeconds: number;
}

export interface ResumePointResponse {
  videoId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: string | null;
}

export interface EnrichedWatchHistoryResponse {
  id: string;
  videoId: string;
  lastPositionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: string;
  video: VideoSummaryResponse;
}

export interface EnrichedMyListResponse {
  id: string;
  videoId: string;
  addedAt: string;
  video: VideoSummaryResponse;
}

export interface MyListToggleResponse {
  videoId: string;
  inList: boolean;
}

export interface LikeToggleResponse {
  videoId: string;
  isLiked: boolean;
  likeCount: number;
}

export interface LikeStatusResponse {
  videoId: string;
  isLiked: boolean;
}

