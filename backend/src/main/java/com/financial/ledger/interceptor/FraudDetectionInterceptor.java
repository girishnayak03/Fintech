package com.financial.ledger.interceptor;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.util.ContentCachingRequestWrapper;

import java.math.BigDecimal;

@Component
@Slf4j
@RequiredArgsConstructor
public class FraudDetectionInterceptor implements HandlerInterceptor {

    private final ObjectMapper objectMapper;
    private static final BigDecimal THRESHOLD = new BigDecimal("10000");

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("POST".equalsIgnoreCase(request.getMethod()) && request.getRequestURI().contains("/api/transfer")) {
            if (request instanceof ContentCachingRequestWrapper) {
                
                String amountHeader = request.getHeader("X-Transaction-Amount");
                if (amountHeader != null) {
                    try {
                        BigDecimal amount = new BigDecimal(amountHeader);
                        if (amount.compareTo(THRESHOLD) > 0) {
                            log.warn("FRAUD ALERT: Large transaction detected: {}", amount);
                            response.sendError(HttpServletResponse.SC_FORBIDDEN, "2FA Required for large transactions");
                            return false;
                        }
                    } catch (NumberFormatException e) {
                        
                    }
                }
            }
        }
        return true;
    }
}
