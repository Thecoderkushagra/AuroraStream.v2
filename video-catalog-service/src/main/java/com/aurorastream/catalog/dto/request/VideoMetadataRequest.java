package com.aurorastream.catalog.dto.request;

import com.aurorastream.catalog.entity.VideoVisibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Payload submitting creator metadata to finalize video ingestion.
 */
public record VideoMetadataRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 255, message = "Title cannot exceed 255 characters")
        String title,

        String description,

        @NotBlank(message = "Category is required")
        @Size(max = 64, message = "Category cannot exceed 64 characters")
        String category,

        List<String> tags,

        VideoVisibility visibility,

        String thumbnailUrl
) {}
