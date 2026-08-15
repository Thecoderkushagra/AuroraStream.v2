package com.aurorastream.catalog.dto.response;

import java.util.UUID;

/**
 * Response containing a direct S3/MinIO presigned upload URL and draft video identifier.
 */
public record PresignedUploadResponse(
        UUID videoId,
        String uploadUrl,
        String s3Key,
        long expiresInSeconds
) {}
