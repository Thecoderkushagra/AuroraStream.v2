package com.aurorastream.catalog.messaging;

import com.aurorastream.catalog.dto.event.VideoFailedEvent;
import com.aurorastream.catalog.dto.event.VideoReadyEvent;
import com.aurorastream.catalog.entity.Video;
import com.aurorastream.catalog.entity.VideoStatus;
import com.aurorastream.catalog.repository.VideoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Kafka event listener consuming processing completion events from 'video.events' topic
 * to complete the asynchronous transcoding feedback loop.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class VideoCatalogEventListener {

    private final VideoRepository videoRepository;
    private final ObjectMapper objectMapper;

    @KafkaListener(
            topics = "video.events",
            groupId = "${spring.kafka.consumer.group-id:aurora-catalog-group}"
    )
    @Transactional
    public void onVideoLifecycleEvent(String payload) {
        try {
            if (payload.contains("hlsMasterUrl")) {
                VideoReadyEvent readyEvent = objectMapper.readValue(payload, VideoReadyEvent.class);
                log.info("Processing VideoReadyEvent for videoId={}", readyEvent.videoId());

                Optional<Video> optionalVideo = videoRepository.findById(readyEvent.videoId());
                if (optionalVideo.isPresent()) {
                    Video video = optionalVideo.get();
                    video.setStatus(VideoStatus.READY);
                    video.setHlsMasterUrl(readyEvent.hlsMasterUrl());
                    video.setDurationSeconds(readyEvent.durationSeconds());
                    videoRepository.save(video);
                    log.info("Successfully updated video videoId={} to READY status with duration={}s hlsUrl={}",
                            video.getId(), video.getDurationSeconds(), video.getHlsMasterUrl());
                } else {
                    log.warn("Received VideoReadyEvent for non-existent video videoId={}", readyEvent.videoId());
                }

            } else if (payload.contains("errorMessage")) {
                VideoFailedEvent failedEvent = objectMapper.readValue(payload, VideoFailedEvent.class);
                log.warn("Processing VideoFailedEvent for videoId={}: {}", failedEvent.videoId(), failedEvent.errorMessage());

                Optional<Video> optionalVideo = videoRepository.findById(failedEvent.videoId());
                if (optionalVideo.isPresent()) {
                    Video video = optionalVideo.get();
                    video.setStatus(VideoStatus.FAILED);
                    videoRepository.save(video);
                    log.info("Successfully updated video videoId={} to FAILED status", video.getId());
                } else {
                    log.warn("Received VideoFailedEvent for non-existent video videoId={}", failedEvent.videoId());
                }
            }
        } catch (Exception ex) {
            log.error("Failed to process event from video.events topic: {}", payload, ex);
        }
    }
}
