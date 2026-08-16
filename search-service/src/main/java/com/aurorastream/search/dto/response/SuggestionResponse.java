package com.aurorastream.search.dto.response;

import java.util.List;

/**
 * Autocomplete prefix suggestion response.
 */
public record SuggestionResponse(
        String query,
        List<String> suggestions
) {}
