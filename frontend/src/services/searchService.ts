import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import { type SearchResponse, type SuggestionResponse } from '@/types/search';

/**
 * Service managing sub-50ms full-text fuzzy search and autocomplete suggestions from Elasticsearch.
 */
export const searchService = {
  /**
   * Executes structured multi-field fuzzy search via GET /api/v1/search.
   */
  async search(
    query?: string,
    category?: string,
    tags?: string[],
    page = 0,
    size = 20
  ): Promise<SearchResponse> {
    const response = await apiClient.get<ApiResponse<SearchResponse>>('/api/v1/search', {
      params: {
        q: query || undefined,
        category: category || undefined,
        tags: tags && tags.length > 0 ? tags.join(',') : undefined,
        page,
        size,
      },
    });
    return response.data.data;
  },

  /**
   * Fetches instant prefix autocomplete suggestions via GET /api/v1/search/suggest.
   */
  async suggest(query: string, limit = 8): Promise<SuggestionResponse> {
    const response = await apiClient.get<ApiResponse<SuggestionResponse>>(
      '/api/v1/search/suggest',
      {
        params: { q: query, limit },
      }
    );
    return response.data.data;
  },
};
