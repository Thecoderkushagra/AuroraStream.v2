package com.aurorastream.catalog.dto.request;

import jakarta.validation.constraints.NotBlank;

/**
 * Payload requesting a presigned direct upload URL for raw media ingestion.
 */
public record InitiateUploadRequest(
        @NotBlank(message = "Filename is required")
        String filename,

        @NotBlank(message = "Content type is required")
        String contentType
) {}
