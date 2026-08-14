package com.aurorastream.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when an action violates a uniqueness constraint or state invariant.
 */
public class ConflictException extends BaseException {

    public ConflictException(String message) {
        super(message, HttpStatus.CONFLICT, "CONFLICT");
    }

    public ConflictException(String message, Throwable cause) {
        super(message, cause, HttpStatus.CONFLICT, "CONFLICT");
    }
}
