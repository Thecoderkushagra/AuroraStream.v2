package com.aurorastream.catalog.service;

import com.aurorastream.catalog.entity.OutboxEvent;
import com.aurorastream.catalog.repository.OutboxEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Scheduled polling worker implementing the Transactional Outbox pattern.
 * Safely dispatches pending database events to Apache Kafka topic 'video.events'.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OutboxPublisherService {

    public static final String TOPIC_VIDEO_EVENTS = "video.events";
    private static final int MAX_RETRIES = 5;

    private final OutboxEventRepository outboxEventRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    @Scheduled(fixedDelay = 2000)
    @Transactional
    public void publishPendingEvents() {
        List<OutboxEvent> pendingEvents = outboxEventRepository.findTop50ByStatusOrderByCreatedAtAsc("PENDING");
        if (pendingEvents.isEmpty()) {
            return;
        }

        log.debug("Found {} pending outbox event(s) to dispatch", pendingEvents.size());

        for (OutboxEvent event : pendingEvents) {
            try {
                kafkaTemplate.send(TOPIC_VIDEO_EVENTS, event.getAggregateId(), event.getPayload())
                        .get(5, TimeUnit.SECONDS);

                event.setStatus("PROCESSED");
                event.setProcessedAt(LocalDateTime.now());
                outboxEventRepository.save(event);
                log.info("Successfully published outbox event id={} aggregateId={} to topic={}",
                        event.getId(), event.getAggregateId(), TOPIC_VIDEO_EVENTS);
            } catch (Exception ex) {
                int nextRetry = event.getRetryCount() + 1;
                event.setRetryCount(nextRetry);
                if (nextRetry >= MAX_RETRIES) {
                    event.setStatus("FAILED");
                    log.error("Outbox event id={} exceeded max retries ({}). Marked as FAILED. Error: {}",
                            event.getId(), MAX_RETRIES, ex.getMessage(), ex);
                } else {
                    log.warn("Failed to dispatch outbox event id={} (attempt {}/{}): {}",
                            event.getId(), nextRetry, MAX_RETRIES, ex.getMessage());
                }
                outboxEventRepository.save(event);
            }
        }
    }
}
