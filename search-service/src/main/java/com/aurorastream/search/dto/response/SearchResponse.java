package com.aurorastream.search.dto.response;

import java.util.List;
import java.util.Map;

/**
 * Paginated search response with aggregated category facets.
 */
public record SearchResponse(
        List<VideoSearchHitResponse> videos,
        long totalHits,
        int page,
        int totalPages,
        Map<String, Long> categoryFacets
) {}
