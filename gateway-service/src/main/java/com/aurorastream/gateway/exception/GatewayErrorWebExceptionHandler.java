package com.aurorastream.gateway.exception;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.reactive.error.ErrorWebExceptionHandler;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.ConnectException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.TimeoutException;

/**
 * Global reactive error handler for edge exceptions, routing failures, and service unavailability.
 */
@Component
@Order(-2)
@Slf4j
public class GatewayErrorWebExceptionHandler implements ErrorWebExceptionHandler, Ordered {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public int getOrder() {
        return -2;
    }

    @Override
    public Mono<Void> handle(ServerWebExchange exchange, Throwable ex) {
        ServerHttpResponse response = exchange.getResponse();

        if (response.isCommitted()) {
            return Mono.error(ex);
        }

        HttpStatus status = resolveHttpStatus(ex);
        String message = resolveErrorMessage(ex, status);

        log.error("Gateway error on path {}: {} - {}", exchange.getRequest().getURI().getPath(), status, ex.getMessage());

        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> errorBody = Map.of(
                "success", false,
                "message", message,
                "data", Map.of(
                        "errorCode", status.name(),
                        "message", message
                ),
                "timestamp", LocalDateTime.now().toString()
        );

        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(errorBody);
        } catch (JsonProcessingException e) {
            bytes = ("{\"success\":false,\"message\":\"" + message + "\"}").getBytes(StandardCharsets.UTF_8);
        }

        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    private HttpStatus resolveHttpStatus(Throwable ex) {
        if (ex instanceof ResponseStatusException rse) {
            HttpStatusCode statusCode = rse.getStatusCode();
            return HttpStatus.resolve(statusCode.value()) != null
                    ? HttpStatus.resolve(statusCode.value())
                    : HttpStatus.INTERNAL_SERVER_ERROR;
        }
        if (ex instanceof ConnectException || ex instanceof TimeoutException) {
            return HttpStatus.SERVICE_UNAVAILABLE;
        }
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }

    private String resolveErrorMessage(Throwable ex, HttpStatus status) {
        if (ex instanceof ResponseStatusException rse && rse.getReason() != null) {
            return rse.getReason();
        }
        if (status == HttpStatus.SERVICE_UNAVAILABLE) {
            return "Service temporarily unavailable. Please try again shortly.";
        }
        if (status == HttpStatus.NOT_FOUND) {
            return "Requested route or resource was not found.";
        }
        if (status == HttpStatus.TOO_MANY_REQUESTS) {
            return "Rate limit exceeded. Please slow down your requests.";
        }
        return "An internal gateway error occurred.";
    }
}
