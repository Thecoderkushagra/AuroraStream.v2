package com.aurorastream.search.config;

import com.aurorastream.search.document.VideoDocument;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.stereotype.Component;

/**
 * Ensures the Elasticsearch 'videos_v2' index exists with custom Edge N-gram analyzers on startup.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ElasticsearchIndexInitializer {

    private final ElasticsearchOperations elasticsearchOperations;

    @PostConstruct
    public void initializeIndex() {
        try {
            IndexOperations indexOps = elasticsearchOperations.indexOps(VideoDocument.class);
            if (!indexOps.exists()) {
                log.info("Creating Elasticsearch index 'videos_v2' with custom Edge N-gram analyzers...");
                indexOps.createWithMapping();
                log.info("Successfully created Elasticsearch index 'videos_v2'.");
            } else {
                log.info("Elasticsearch index 'videos_v2' already exists.");
            }
        } catch (Exception ex) {
            log.warn("Failed to automatically verify/create Elasticsearch index 'videos_v2': {}", ex.getMessage());
        }
    }
}
