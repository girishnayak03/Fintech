package com.financial.ledger.controller;

import com.financial.ledger.dto.SavingsGoalRequest;
import com.financial.ledger.dto.SavingsGoalResponse;
import com.financial.ledger.service.SavingsGoalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    @PostMapping
    public ResponseEntity<SavingsGoalResponse> createGoal(@RequestBody SavingsGoalRequest request) {
        return ResponseEntity.ok(savingsGoalService.createGoal(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SavingsGoalResponse>> getGoalsByUser(@PathVariable UUID userId) {
        return ResponseEntity.ok(savingsGoalService.getGoalsByUser(userId));
    }

    @PostMapping("/{goalId}/contribute")
    public ResponseEntity<SavingsGoalResponse> contribute(
            @PathVariable UUID goalId,
            @RequestBody Map<String, BigDecimal> body) {
        BigDecimal amount = body.get("amount");
        return ResponseEntity.ok(savingsGoalService.contribute(goalId, amount));
    }

    @DeleteMapping("/{goalId}")
    public ResponseEntity<Void> deleteGoal(@PathVariable UUID goalId) {
        savingsGoalService.deleteGoal(goalId);
        return ResponseEntity.noContent().build();
    }
}
