export interface PresignedUploadRequest {
  filename: string;
  contentType: string;
}

export interface PresignedUploadResponse {
  videoId: string;
  uploadUrl: string;
  s3Key: string;
  expiresInSeconds: number;
}

export interface VideoMetadataRequest {
  title: string;
  description: string;
  category: string;
  tags: string[];
  visibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE';
  thumbnailUrl?: string;
}

export interface StudioVideoItem {
  id: string;
  channelId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  visibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE';
  status: 'DRAFT' | 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED';
  durationSeconds: number;
  thumbnailUrl?: string;
  hlsMasterUrl?: string;
  viewCount: number;
  likeCount: number;
  createdAt: string;
}
