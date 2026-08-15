package com.aurorastream.transcoder.storage;

import com.aurorastream.transcoder.config.MinioClientConfig;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import java.util.stream.Stream;

/**
 * Storage service managing raw media ingestion downloads and transcoded HLS multi-file uploads.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TranscoderStorageService {

    private final MinioClient minioClient;
    private final MinioClientConfig minioClientConfig;

    /**
     * Downloads raw MP4 video from MinIO 'aurora-raw-uploads' to the local scratch disk.
     */
    public void downloadRawFile(String rawS3Key, Path targetLocalPath) throws Exception {
        log.info("Downloading raw media: bucket={} key={} to localPath={}",
                minioClientConfig.getBucketRaw(), rawS3Key, targetLocalPath);

        Files.createDirectories(targetLocalPath.getParent());

        try (InputStream is = minioClient.getObject(
                GetObjectArgs.builder()
                        .bucket(minioClientConfig.getBucketRaw())
                        .object(rawS3Key)
                        .build()
        )) {
            Files.copy(is, targetLocalPath, StandardCopyOption.REPLACE_EXISTING);
        }

        log.info("Downloaded raw media successfully ({} bytes)", Files.size(targetLocalPath));
    }

    /**
     * Recursively uploads all HLS playlist manifests (.m3u8) and video segment (.ts) chunks to MinIO.
     *
     * @param videoId    The unique video identifier
     * @param hlsLocalDir Local directory containing master.m3u8, variant playlists, and chunks
     * @return The master playlist relative S3 key (e.g., "hls/{videoId}/master.m3u8")
     */
    public String uploadHlsDirectory(UUID videoId, Path hlsLocalDir) throws Exception {
        log.info("Uploading transcoded HLS directory for videoId={} from localDir={}", videoId, hlsLocalDir);

        String prefix = "hls/" + videoId + "/";

        try (Stream<Path> pathStream = Files.walk(hlsLocalDir)) {
            for (Path file : (Iterable<Path>) pathStream.filter(Files::isRegularFile)::iterator) {
                String relativePath = hlsLocalDir.relativize(file).toString().replace('\\', '/');
                String objectKey = prefix + relativePath;
                String contentType = resolveContentType(file.getFileName().toString());
                long fileSize = Files.size(file);

                try (InputStream is = Files.newInputStream(file)) {
                    minioClient.putObject(
                            PutObjectArgs.builder()
                                    .bucket(minioClientConfig.getBucketHls())
                                    .object(objectKey)
                                    .stream(is, fileSize, -1)
                                    .contentType(contentType)
                                    .build()
                    );
                }
                log.debug("Uploaded HLS artifact: key={} ({} bytes)", objectKey, fileSize);
            }
        }

        String masterKey = prefix + "master.m3u8";
        log.info("Finished uploading HLS artifacts for videoId={}. Master manifest: {}", videoId, masterKey);
        return masterKey;
    }

    private String resolveContentType(String filename) {
        if (filename.endsWith(".m3u8")) {
            return "application/vnd.apple.mpegurl";
        } else if (filename.endsWith(".ts")) {
            return "video/MP2T";
        } else if (filename.endsWith(".key")) {
            return "application/octet-stream";
        }
        return "application/octet-stream";
    }
}
