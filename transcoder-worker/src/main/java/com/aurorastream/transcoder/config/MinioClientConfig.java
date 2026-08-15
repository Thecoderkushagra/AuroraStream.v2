package com.aurorastream.transcoder.config;

import io.minio.MinioClient;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * MinIO S3 object storage configuration for raw video downloading and HLS chunk uploading.
 */
@Configuration
@ConfigurationProperties(prefix = "application.minio")
@Getter
@Setter
public class MinioClientConfig {

    private String endpoint = "http://localhost:9000";
    private String accessKey = "minioadmin";
    private String secretKey = "minioadmin";
    private String bucketRaw = "aurora-raw-uploads";
    private String bucketHls = "aurora-hls-streams";

    @Bean
    public MinioClient minioClient() {
        return MinioClient.builder()
                .endpoint(endpoint)
                .credentials(accessKey, secretKey)
                .build();
    }
}
