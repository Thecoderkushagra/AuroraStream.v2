package com.aurorastream.catalog.entity;

/**
 * Processing and publication status of a video asset.
 */
public enum VideoStatus {
    DRAFT,
    UPLOADING,
    PROCESSING,
    READY,
    FAILED,
    BLOCKED
}
