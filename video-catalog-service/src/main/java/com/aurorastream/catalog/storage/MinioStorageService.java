package com.aurorastream.catalog.storage;

import com.aurorastream.common.exception.BadRequestException;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * MinIO object storage service managing presigned direct client uploads and downloads.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MinioStorageService {

    private final MinioClient minioClient;
    private final MinioStorageConfig minioStorageConfig;

    /**
     * Generates a short-lived presigned PUT URL allowing clients to stream raw media directly to MinIO.
     */
    public String generatePresignedUploadUrl(String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.PUT)
                            .bucket(minioStorageConfig.getBucketRaw())
                            .object(objectKey)
                            .expiry(minioStorageConfig.getPresignedExpirySeconds(), TimeUnit.SECONDS)
                            .build()
            );
        } catch (Exception ex) {
            log.error("Failed to generate presigned PUT URL for key={}: {}", objectKey, ex.getMessage(), ex);
            throw new BadRequestException("Failed to generate presigned upload URL: " + ex.getMessage());
        }
    }

    /**
     * Generates a presigned GET URL for reading protected media assets.
     */
    public String generatePresignedDownloadUrl(String bucket, String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(bucket)
                            .object(objectKey)
                            .expiry(minioStorageConfig.getPresignedExpirySeconds(), TimeUnit.SECONDS)
                            .build()
            );
        } catch (Exception ex) {
            log.error("Failed to generate presigned GET URL for bucket={} key={}: {}", bucket, objectKey, ex.getMessage(), ex);
            throw new BadRequestException("Failed to generate presigned download URL: " + ex.getMessage());
        }
    }

    public String getRawBucket() {
        return minioStorageConfig.getBucketRaw();
    }

    public String getHlsBucket() {
        return minioStorageConfig.getBucketHls();
    }

    public int getPresignedExpirySeconds() {
        return minioStorageConfig.getPresignedExpirySeconds();
    }
}
