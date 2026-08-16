package com.aurorastream.catalog.config;

import com.aurorastream.common.constants.SecurityConstants;
import feign.RequestInterceptor;
import feign.RequestTemplate;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * OpenFeign security and distributed tracing context propagation configuration.
 * Automatically forwards X-User-* and X-Trace-Id headers across internal microservice HTTP hops.
 */
@Configuration
@Slf4j
public class FeignClientSecurityConfig {

    @Bean
    public RequestInterceptor feignRequestInterceptor() {
        return (RequestTemplate requestTemplate) -> {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();

                propagateHeader(request, requestTemplate, SecurityConstants.HEADER_USER_ID);
                propagateHeader(request, requestTemplate, SecurityConstants.HEADER_USER_EMAIL);
                propagateHeader(request, requestTemplate, SecurityConstants.HEADER_USER_ROLES);
                propagateHeader(request, requestTemplate, SecurityConstants.HEADER_TRACE_ID);
                propagateHeader(request, requestTemplate, "traceparent");
            }
        };
    }

    private void propagateHeader(HttpServletRequest request, RequestTemplate template, String headerName) {
        String headerValue = request.getHeader(headerName);
        if (headerValue != null && !headerValue.isBlank()) {
            template.header(headerName, headerValue);
            log.trace("Propagated Feign security header [{}={}]", headerName, headerValue);
        }
    }
}
