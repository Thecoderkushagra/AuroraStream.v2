package com.aurorastream.catalog.storage;

import io.minio.MinioClient;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * MinIO S3 object storage connection and bucket configuration.
 */
@Configuration
@ConfigurationProperties(prefix = "application.minio")
@Getter
@Setter
public class MinioStorageConfig {

    private String endpoint = "http://localhost:9000";
    private String accessKey = "minioadmin";
    private String secretKey = "minioadmin";
    private String bucketRaw = "aurora-raw-uploads";
    private String bucketHls = "aurora-hls-streams";
    private int presignedExpirySeconds = 3600;

    @Bean
    public MinioClient minioClient() {
        return MinioClient.builder()
                .endpoint(endpoint)
                .credentials(accessKey, secretKey)
                .build();
    }
}
