import { type ChannelSummary } from './auth';

export type VideoStatus = 'DRAFT' | 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED';
export type VideoVisibility = 'PUBLIC' | 'UNLISTED' | 'PRIVATE';

export interface VideoSummaryResponse {
  id: string;
  channelId: string;
  title: string;
  description?: string;
  category?: string;
  tags?: string[];
  thumbnailUrl?: string;
  hlsMasterUrl?: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  channelName?: string;
  channelAvatarUrl?: string;
  createdAt?: string;
}

export interface VideoSearchHitResponse {
  id: string;
  channelId: string;
  channelName: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  thumbnailUrl: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  publishedAt?: string;
  createdAt: string;
}

export interface EnrichedVideoResponse {
  id: string;
  channelId: string;
  title: string;
  description: string;
  status: VideoStatus;
  visibility: VideoVisibility;
  category: string;
  tags: string[];
  thumbnailUrl: string;
  hlsMasterUrl: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  publishedAt?: string;
  createdAt: string;
  channel: ChannelSummary;
}

export interface RecommendedVideoResponse {
  id: string;
  channelId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  thumbnailUrl: string;
  hlsMasterUrl: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  score: number;
  publishedAt?: string;
  createdAt: string;
  channel: ChannelSummary;
}

export interface Page<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  size: number;
  number: number;
  empty: boolean;
}
