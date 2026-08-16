package com.aurorastream.search.controller;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.search.dto.response.SearchResponse;
import com.aurorastream.search.dto.response.SuggestionResponse;
import com.aurorastream.search.service.VideoSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST controller exposing sub-50ms full-text fuzzy search, category faceted discovery,
 * and instant prefix autocomplete suggestions.
 */
@RestController
@RequestMapping("/api/v1/search")
@RequiredArgsConstructor
public class SearchController {

    private final VideoSearchService videoSearchService;

    @GetMapping
    public ApiResponse<SearchResponse> search(
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "tags", required = false) List<String> tags,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size
    ) {
        SearchResponse response = videoSearchService.search(query, category, tags, page, size);
        return ApiResponse.success(response, "Search results retrieved successfully");
    }

    @GetMapping("/suggest")
    public ApiResponse<SuggestionResponse> suggest(
            @RequestParam(name = "q") String query,
            @RequestParam(name = "limit", defaultValue = "10") int limit
    ) {
        SuggestionResponse response = videoSearchService.suggest(query, limit);
        return ApiResponse.success(response, "Autocomplete suggestions retrieved successfully");
    }
}
