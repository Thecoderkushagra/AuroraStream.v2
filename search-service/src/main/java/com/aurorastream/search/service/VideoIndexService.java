package com.aurorastream.search.service;

import com.aurorastream.search.document.VideoDocument;
import com.aurorastream.search.repository.VideoElasticsearchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service managing Elasticsearch document indexing and deletion for video search read-models.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoIndexService {

    private final VideoElasticsearchRepository videoElasticsearchRepository;

    public void indexVideo(VideoDocument document) {
        videoElasticsearchRepository.save(document);
        log.info("Successfully indexed video document id={} title='{}' status={}",
                document.getId(), document.getTitle(), document.getStatus());
    }

    public Optional<VideoDocument> findById(String id) {
        return videoElasticsearchRepository.findById(id);
    }

    public void removeVideo(String videoId) {
        videoElasticsearchRepository.deleteById(videoId);
        log.info("Removed video document id={} from Elasticsearch", videoId);
    }
}
