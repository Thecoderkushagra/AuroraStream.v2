package com.aurorastream.recommendation.exception;

import com.aurorastream.common.dto.ApiResponse;
import com.aurorastream.common.dto.ErrorDetails;
import com.aurorastream.common.exception.BaseException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

/**
 * Centralized exception handler for recommendation-service formatting uniform ApiResponse JSON.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(BaseException.class)
    public ResponseEntity<ApiResponse<ErrorDetails>> handleBaseException(BaseException ex) {
        log.warn("Handled business exception in recommendation-service [code={}]: {}", ex.getErrorCode(), ex.getMessage());
        ErrorDetails errorDetails = ErrorDetails.of(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity
                .status(ex.getStatus())
                .body(ApiResponse.error(ex.getMessage(), errorDetails));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<ErrorDetails>> handleValidationException(MethodArgumentNotValidException ex) {
        List<String> validationErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .toList();

        String errorMessage = "Validation failed for " + ex.getBindingResult().getFieldErrorCount() + " field(s)";
        log.warn("Input validation failure in recommendation-service: {}", validationErrors);

        ErrorDetails errorDetails = ErrorDetails.of("VALIDATION_FAILED", errorMessage, validationErrors);
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(errorMessage, errorDetails));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<ErrorDetails>> handleGenericException(Exception ex) {
        log.error("Unhandled exception in recommendation-service", ex);
        ErrorDetails errorDetails = ErrorDetails.of("INTERNAL_SERVER_ERROR", "An unexpected server error occurred");
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("An unexpected server error occurred", errorDetails));
    }
}
