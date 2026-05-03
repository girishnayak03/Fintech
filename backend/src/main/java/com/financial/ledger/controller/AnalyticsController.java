package com.financial.ledger.controller;

import com.financial.ledger.dto.MonthlySpendingItem;
import com.financial.ledger.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/{accountId}/monthly")
    public ResponseEntity<List<MonthlySpendingItem>> getMonthlySpending(@PathVariable UUID accountId) {
        return ResponseEntity.ok(analyticsService.getMonthlySpending(accountId));
    }

    @GetMapping("/{accountId}/summary")
    public ResponseEntity<Map<String, Object>> getAccountSummary(@PathVariable UUID accountId) {
        AnalyticsService.AccountSummary summary = analyticsService.getAccountSummary(accountId);
        return ResponseEntity.ok(Map.of(
                "totalIn", summary.totalIn(),
                "totalOut", summary.totalOut(),
                "balance", summary.balance()
        ));
    }
}
