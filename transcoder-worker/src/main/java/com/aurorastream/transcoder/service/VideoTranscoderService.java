package com.aurorastream.transcoder.service;

import com.aurorastream.transcoder.config.TranscoderProperties;
import com.aurorastream.transcoder.dto.event.VideoFailedEvent;
import com.aurorastream.transcoder.dto.event.VideoReadyEvent;
import com.aurorastream.transcoder.dto.event.VideoUploadedEvent;
import com.aurorastream.transcoder.engine.FfmpegTranscoderEngine;
import com.aurorastream.transcoder.engine.FfprobeService;
import com.aurorastream.transcoder.engine.MediaMetadata;
import com.aurorastream.transcoder.storage.TranscoderStorageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.FileSystemUtils;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Orchestration service executing the complete end-to-end video transcoding pipeline:
 * MinIO Download -> FFprobe -> FFmpeg ABR Multi-Rendition -> MinIO HLS Upload -> Kafka Event.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoTranscoderService {

    public static final String TOPIC_VIDEO_EVENTS = "video.events";

    private final TranscoderStorageService transcoderStorageService;
    private final FfprobeService ffprobeService;
    private final FfmpegTranscoderEngine ffmpegTranscoderEngine;
    private final TranscoderProperties transcoderProperties;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final MeterRegistry meterRegistry;

    private final Set<UUID> activeJobs = ConcurrentHashMap.newKeySet();

    @PostConstruct
    public void initMetrics() {
        Gauge.builder("transcoder.active.jobs", activeJobs, Set::size)
                .description("Number of active concurrent video transcoding jobs")
                .register(meterRegistry);
    }

    public void processVideo(VideoUploadedEvent event) {
        UUID videoId = event.videoId();

        if (!activeJobs.add(videoId)) {
            log.warn("Transcoding job for videoId={} is already in-progress. Skipping duplicate event.", videoId);
            return;
        }

        log.info("Starting transcoding pipeline for videoId={} title='{}'", videoId, event.title());

        Path jobDir = Paths.get(transcoderProperties.getScratchDir(), videoId.toString());
        Path rawInputFile = jobDir.resolve("raw_input.mp4");
        Path hlsOutputDir = jobDir.resolve("hls");

        try {
            Files.createDirectories(jobDir);

            // 1. Download raw media from MinIO
            transcoderStorageService.downloadRawFile(event.rawS3Key(), rawInputFile);

            // 2. Extract media metadata via FFprobe
            MediaMetadata metadata = ffprobeService.probe(rawInputFile);

            // 3. Transcode into 1080p, 720p, and 360p HLS variant directory
            Timer.Sample transcodeTimer = Timer.start(meterRegistry);
            ffmpegTranscoderEngine.transcodeToHls(rawInputFile, hlsOutputDir);
            transcodeTimer.stop(Timer.builder("ffmpeg.transcode.duration")
                    .description("Duration of FFmpeg video transcoding")
                    .tag("resolution", "multi-bitrate")
                    .publishPercentiles(0.5, 0.9, 0.95, 0.99)
                    .register(meterRegistry));

            // 4. Upload HLS directory to MinIO S3
            String masterManifestKey = transcoderStorageService.uploadHlsDirectory(videoId, hlsOutputDir);

            // 5. Emit VideoReadyEvent back to Kafka
            VideoReadyEvent readyEvent = new VideoReadyEvent(
                    videoId,
                    event.channelId(),
                    masterManifestKey,
                    metadata.durationSeconds(),
                    LocalDateTime.now()
            );

            String readyJson = objectMapper.writeValueAsString(readyEvent);
            kafkaTemplate.send(TOPIC_VIDEO_EVENTS, videoId.toString(), readyJson);
            log.info("Transcoding complete! Published VideoReadyEvent for videoId={}", videoId);

        } catch (Exception ex) {
            log.error("Transcoding failed for videoId={}: {}", videoId, ex.getMessage(), ex);

            try {
                VideoFailedEvent failedEvent = new VideoFailedEvent(
                        videoId,
                        event.channelId(),
                        ex.getMessage() != null ? ex.getMessage() : "Unknown transcoding error",
                        LocalDateTime.now()
                );
                String failedJson = objectMapper.writeValueAsString(failedEvent);
                kafkaTemplate.send(TOPIC_VIDEO_EVENTS, videoId.toString(), failedJson);
            } catch (Exception kafkaEx) {
                log.error("Failed to publish VideoFailedEvent for videoId={}: {}", videoId, kafkaEx.getMessage());
            }

        } finally {
            activeJobs.remove(videoId);
            try {
                FileSystemUtils.deleteRecursively(jobDir);
                log.info("Cleaned up scratch job directory: {}", jobDir);
            } catch (Exception cleanupEx) {
                log.warn("Failed to delete scratch directory {}: {}", jobDir, cleanupEx.getMessage());
            }
        }
    }
}
