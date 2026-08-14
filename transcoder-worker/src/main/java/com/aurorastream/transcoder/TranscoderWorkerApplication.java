package com.aurorastream.transcoder;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * AuroraStream.v2 Transcoder Worker Application.
 * Isolated background processing worker for FFmpeg multi-bitrate HLS segmentation and encryption.
 */
@SpringBootApplication
@EnableDiscoveryClient
public class TranscoderWorkerApplication {

    public static void main(String[] args) {
        SpringApplication.run(TranscoderWorkerApplication.class, args);
    }
}
