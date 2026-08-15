package com.aurorastream.transcoder.engine;

import com.aurorastream.transcoder.config.TranscoderProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/**
 * Service executing FFprobe CLI to extract video dimensions, duration, and codec metadata.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FfprobeService {

    private final TranscoderProperties transcoderProperties;

    public MediaMetadata probe(Path mediaFilePath) {
        log.info("Probing media metadata for file: {}", mediaFilePath);

        List<String> command = new ArrayList<>();
        command.add(transcoderProperties.getFfprobePath());
        command.add("-v");
        command.add("error");
        command.add("-show_entries");
        command.add("stream=width,height,codec_name:format=duration");
        command.add("-of");
        command.add("default=noprint_wrappers=1");
        command.add(mediaFilePath.toAbsolutePath().toString());

        ProcessBuilder processBuilder = new ProcessBuilder(command);
        processBuilder.redirectErrorStream(true);

        int duration = 0;
        int width = 1920;
        int height = 1080;
        String codec = "h264";

        try {
            Process process = processBuilder.start();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    line = line.trim();
                    if (line.startsWith("duration=")) {
                        String durStr = line.substring(9).trim();
                        try {
                            double durDouble = Double.parseDouble(durStr);
                            duration = (int) Math.round(durDouble);
                        } catch (NumberFormatException ignored) {}
                    } else if (line.startsWith("width=")) {
                        String widthStr = line.substring(6).trim();
                        try {
                            width = Integer.parseInt(widthStr);
                        } catch (NumberFormatException ignored) {}
                    } else if (line.startsWith("height=")) {
                        String heightStr = line.substring(7).trim();
                        try {
                            height = Integer.parseInt(heightStr);
                        } catch (NumberFormatException ignored) {}
                    } else if (line.startsWith("codec_name=")) {
                        codec = line.substring(11).trim();
                    }
                }
            }

            int exitCode = process.waitFor();
            if (exitCode != 0) {
                log.warn("FFprobe exited with non-zero code {}. Defaulting metadata.", exitCode);
            }
        } catch (Exception ex) {
            log.warn("Failed to execute FFprobe ({}). Utilizing fallback metadata.", ex.getMessage());
        }

        if (duration <= 0) {
            duration = 1;
        }

        MediaMetadata metadata = new MediaMetadata(duration, width, height, codec);
        log.info("Probed metadata: duration={}s resolution={}x{} codec={}",
                metadata.durationSeconds(), metadata.width(), metadata.height(), metadata.codecName());
        return metadata;
    }
}
