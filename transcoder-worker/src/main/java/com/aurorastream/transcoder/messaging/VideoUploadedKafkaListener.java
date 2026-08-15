package com.aurorastream.transcoder.messaging;

import com.aurorastream.transcoder.dto.event.VideoUploadedEvent;
import com.aurorastream.transcoder.service.VideoTranscoderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executor;

/**
 * Kafka listener consuming 'video.events' and delegating transcoding jobs
 * to the bounded transcoder platform thread pool.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class VideoUploadedKafkaListener {

    private final VideoTranscoderService videoTranscoderService;
    private final ObjectMapper objectMapper;

    @Qualifier("transcoderTaskExecutor")
    private final Executor transcoderTaskExecutor;

    @KafkaListener(
            topics = "video.events",
            groupId = "${spring.kafka.consumer.group-id:aurora-transcoder-group}"
    )
    public void onVideoEvent(String message) {
        try {
            if (!message.contains("rawS3Key")) {
                log.debug("Ignoring non-upload event on video.events topic");
                return;
            }

            VideoUploadedEvent event = objectMapper.readValue(message, VideoUploadedEvent.class);
            log.info("Received VideoUploadedEvent for videoId={}. Submitting to worker thread pool.", event.videoId());

            transcoderTaskExecutor.execute(() -> videoTranscoderService.processVideo(event));

        } catch (Exception ex) {
            log.error("Failed to parse incoming Kafka event payload: {}", message, ex);
        }
    }
}
