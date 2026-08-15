package com.aurorastream.transcoder.engine;

/**
 * Exception thrown when FFmpeg or FFprobe process execution fails.
 */
public class TranscodingException extends RuntimeException {

    public TranscodingException(String message) {
        super(message);
    }

    public TranscodingException(String message, Throwable cause) {
        super(message, cause);
    }
}
