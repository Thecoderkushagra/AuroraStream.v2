package com.aurorastream.catalog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.web.config.EnableSpringDataWebSupport;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * AuroraStream.v2 Video Catalog Service Application.
 * Manages video metadata, presigned ingestion workflows, transactional outbox event publishing,
 * and OpenFeign inter-service creator channel metadata enrichment.
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.aurorastream.catalog.client")
@EnableScheduling
@EnableSpringDataWebSupport(pageSerializationMode = EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO)
public class VideoCatalogServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(VideoCatalogServiceApplication.class, args);
    }
}
