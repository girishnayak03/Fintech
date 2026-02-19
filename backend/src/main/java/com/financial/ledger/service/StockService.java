package com.financial.ledger.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StockService {

    // In a real app, this would be configured via properties
    private final String simulateStockApiUrl = "http://localhost:8080/api/mock/stocks/";
    
    
    private final RestTemplate restTemplate = new RestTemplate();

    public BigDecimal getStockPrice(String symbol) {
        try {
            
            Map<String, Object> response = restTemplate.getForObject(simulateStockApiUrl + symbol, Map.class);
            if (response != null && response.containsKey("price")) {
                Object priceObj = response.get("price");
                if (priceObj instanceof Double) {
                    return BigDecimal.valueOf((Double) priceObj);
                } else if (priceObj instanceof Integer) {
                    return BigDecimal.valueOf((Integer) priceObj);
                } else if (priceObj instanceof String) {
                    return new BigDecimal((String) priceObj);
                }
                 
            }
        } catch (Exception e) {
            // Fallback or rethrow
            throw new RuntimeException("Failed to fetch stock price for " + symbol, e);
        }
        return BigDecimal.ZERO;
    }
}
