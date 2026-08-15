package com.aurorastream.transcoder.engine;

import com.aurorastream.transcoder.config.TranscoderProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/**
 * High-performance FFmpeg Adaptive Bitrate (ABR) transcoding engine.
 * Generates 1080p, 720p, and 360p HLS variant playlists and a multi-variant master.m3u8 manifest.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FfmpegTranscoderEngine {

    private final TranscoderProperties transcoderProperties;

    public void transcodeToHls(Path inputFilePath, Path hlsOutputDir) {
        log.info("Starting FFmpeg ABR transcoding for input={} into outputDir={}", inputFilePath, hlsOutputDir);

        try {
            Files.createDirectories(hlsOutputDir);

            Path dir1080p = hlsOutputDir.resolve("1080p");
            Path dir720p = hlsOutputDir.resolve("720p");
            Path dir360p = hlsOutputDir.resolve("360p");

            Files.createDirectories(dir1080p);
            Files.createDirectories(dir720p);
            Files.createDirectories(dir360p);

            // 1. Transcode 1080p rendition (4500k video, 192k audio)
            transcodeVariant(inputFilePath, dir1080p, 1920, 1080, "4500k", "4800k", "9000k", "192k");

            // 2. Transcode 720p rendition (2200k video, 128k audio)
            transcodeVariant(inputFilePath, dir720p, 1280, 720, "2200k", "2400k", "4400k", "128k");

            // 3. Transcode 360p rendition (800k video, 96k audio)
            transcodeVariant(inputFilePath, dir360p, 640, 360, "800k", "880k", "1600k", "96k");

            // 4. Generate Master Manifest
            generateMasterManifest(hlsOutputDir);

            log.info("FFmpeg ABR transcoding completed successfully in {}", hlsOutputDir);

        } catch (TranscodingException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Unexpected failure during FFmpeg transcoding: {}", ex.getMessage(), ex);
            throw new TranscodingException("FFmpeg transcoding pipeline failed: " + ex.getMessage(), ex);
        }
    }

    private void transcodeVariant(
            Path inputFilePath,
            Path variantDir,
            int width,
            int height,
            String videoBitrate,
            String maxRate,
            String bufSize,
            String audioBitrate
    ) throws Exception {

        String segmentPattern = variantDir.resolve("segment_%03d.ts").toAbsolutePath().toString();
        String playlistFile = variantDir.resolve("index.m3u8").toAbsolutePath().toString();
        int segmentDuration = transcoderProperties.getSegmentDurationSeconds();

        List<String> command = new ArrayList<>();
        command.add(transcoderProperties.getFfmpegPath());
        command.add("-y");
        command.add("-i");
        command.add(inputFilePath.toAbsolutePath().toString());

        // Video filter: scale down while maintaining aspect ratio, pad to target canvas if needed
        command.add("-vf");
        command.add(String.format("scale=w=%d:h=%d:force_original_aspect_ratio=decrease,pad=%d:%d:(ow-iw)/2:(oh-ih)/2",
                width, height, width, height));

        // Codecs & Bitrates
        command.add("-c:v");
        command.add("libx264");
        command.add("-preset");
        command.add("veryfast");
        command.add("-b:v");
        command.add(videoBitrate);
        command.add("-maxrate");
        command.add(maxRate);
        command.add("-bufsize");
        command.add(bufSize);
        command.add("-c:a");
        command.add("aac");
        command.add("-b:a");
        command.add(audioBitrate);
        command.add("-ar");
        command.add("48000");

        // HLS Packaging
        command.add("-hls_time");
        command.add(String.valueOf(segmentDuration));
        command.add("-hls_playlist_type");
        command.add("vod");
        command.add("-hls_segment_filename");
        command.add(segmentPattern);
        command.add(playlistFile);

        log.debug("Executing FFmpeg variant command: {}", String.join(" ", command));

        ProcessBuilder processBuilder = new ProcessBuilder(command);
        processBuilder.redirectErrorStream(true);

        Process process = processBuilder.start();
        StringBuilder outputLogs = new StringBuilder();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                outputLogs.append(line).append("\n");
            }
        }

        int exitCode = process.waitFor();
        if (exitCode != 0) {
            log.error("FFmpeg exited with error code {}. Log snippet:\n{}", exitCode, outputLogs);
            throw new TranscodingException(String.format("FFmpeg failed for rendition %dx%d with exit code %d", width, height, exitCode));
        }
    }

    private void generateMasterManifest(Path hlsOutputDir) throws Exception {
        String masterContent = """
                #EXTM3U
                #EXT-X-VERSION:3
                #EXT-X-STREAM-INF:BANDWIDTH=4692000,RESOLUTION=1920x1080,NAME="1080p"
                1080p/index.m3u8
                #EXT-X-STREAM-INF:BANDWIDTH=2328000,RESOLUTION=1280x720,NAME="720p"
                720p/index.m3u8
                #EXT-X-STREAM-INF:BANDWIDTH=896000,RESOLUTION=640x360,NAME="360p"
                360p/index.m3u8
                """;

        Path masterFile = hlsOutputDir.resolve("master.m3u8");
        Files.writeString(masterFile, masterContent);
        log.info("Generated master HLS playlist at {}", masterFile);
    }
}
