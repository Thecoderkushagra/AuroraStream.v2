package com.aurorastream.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when authentication fails or valid credentials/tokens are missing.
 */
public class UnauthorizedException extends BaseException {

    public UnauthorizedException(String message) {
        super(message, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }

    public UnauthorizedException(String message, Throwable cause) {
        super(message, cause, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }
}
