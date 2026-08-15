package com.aurorastream.transcoder.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Transcoder worker operational configuration properties.
 */
@Configuration
@ConfigurationProperties(prefix = "application.transcoder")
@Getter
@Setter
public class TranscoderProperties {

    private String scratchDir = "/tmp/aurora-transcoder";
    private String ffmpegPath = "ffmpeg";
    private String ffprobePath = "ffprobe";
    private int maxConcurrentJobs = 2;
    private int segmentDurationSeconds = 6;
}
