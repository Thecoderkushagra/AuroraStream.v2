import { type VideoSearchHitResponse } from './video';

export interface SearchResponse {
  videos: VideoSearchHitResponse[];
  totalHits: number;
  page: number;
  totalPages: number;
  categoryFacets: Record<string, number>;
}

export interface SuggestionResponse {
  query: string;
  suggestions: string[];
}
