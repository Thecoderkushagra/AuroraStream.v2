package com.aurorastream.search.repository;

import com.aurorastream.search.document.VideoDocument;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data Elasticsearch repository for VideoDocument CRUD operations.
 */
@Repository
public interface VideoElasticsearchRepository extends ElasticsearchRepository<VideoDocument, String> {

    List<VideoDocument> findByChannelId(String channelId);

    List<VideoDocument> findByCategory(String category);
}
