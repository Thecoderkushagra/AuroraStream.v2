package com.aurorastream.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a client provides invalid input parameters or malformed payloads.
 */
public class BadRequestException extends BaseException {

    public BadRequestException(String message) {
        super(message, HttpStatus.BAD_REQUEST, "BAD_REQUEST");
    }

    public BadRequestException(String message, Throwable cause) {
        super(message, cause, HttpStatus.BAD_REQUEST, "BAD_REQUEST");
    }
}
