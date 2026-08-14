package com.aurorastream.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Standardized error payload representation for exceptions and validation failures.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorDetails(
        String errorCode,
        String message,
        List<String> details,
        LocalDateTime timestamp
) {

    public static ErrorDetails of(String errorCode, String message, List<String> details) {
        return new ErrorDetails(errorCode, message, details, LocalDateTime.now());
    }

    public static ErrorDetails of(String errorCode, String message) {
        return new ErrorDetails(errorCode, message, List.of(), LocalDateTime.now());
    }
}
