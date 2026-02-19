package com.financial.ledger.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/mock/stocks")
public class MockStockController {

    @GetMapping("/{symbol}")
    public ResponseEntity<Map<String, Object>> getStockPrice(@PathVariable String symbol) {
        double price = 100 + (200 - 100) * ThreadLocalRandom.current().nextDouble();
        BigDecimal bdPrice = BigDecimal.valueOf(price).setScale(2, BigDecimal.ROUND_HALF_UP);
        
        return ResponseEntity.ok(Map.of(
                "symbol", symbol.toUpperCase(),
                "price", bdPrice,
                "currency", "USD"
        ));
    }
}
