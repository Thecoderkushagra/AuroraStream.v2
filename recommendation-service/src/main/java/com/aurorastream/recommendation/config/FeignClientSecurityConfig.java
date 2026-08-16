package com.aurorastream.recommendation.config;

import com.aurorastream.common.constants.SecurityConstants;
import feign.RequestInterceptor;
import feign.RequestTemplate;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.UUID;

/**
 * OpenFeign security interceptor propagating trusted identity headers and distributed trace IDs.
 */
@Configuration
public class FeignClientSecurityConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {
        return (RequestTemplate template) -> {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();

                forwardHeader(request, template, SecurityConstants.HEADER_USER_ID);
                forwardHeader(request, template, SecurityConstants.HEADER_USER_EMAIL);
                forwardHeader(request, template, SecurityConstants.HEADER_USER_ROLES);
                forwardHeader(request, template, SecurityConstants.HEADER_TRACE_ID);
                forwardHeader(request, template, "traceparent");
            }

            if (!template.headers().containsKey(SecurityConstants.HEADER_TRACE_ID)) {
                template.header(SecurityConstants.HEADER_TRACE_ID, UUID.randomUUID().toString());
            }
        };
    }

    private void forwardHeader(HttpServletRequest request, RequestTemplate template, String headerName) {
        String value = request.getHeader(headerName);
        if (value != null && !value.isBlank()) {
            template.header(headerName, value);
        }
    }
}
