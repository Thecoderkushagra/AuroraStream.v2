package com.aurorastream.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when an authenticated principal attempts an operation beyond their privileges.
 */
public class ForbiddenException extends BaseException {

    public ForbiddenException(String message) {
        super(message, HttpStatus.FORBIDDEN, "FORBIDDEN");
    }

    public ForbiddenException(String message, Throwable cause) {
        super(message, cause, HttpStatus.FORBIDDEN, "FORBIDDEN");
    }
}
