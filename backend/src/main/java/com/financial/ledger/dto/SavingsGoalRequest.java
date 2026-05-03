package com.financial.ledger.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class SavingsGoalRequest {
    private UUID userId;
    private String name;
    private BigDecimal targetAmount;
    private LocalDate targetDate;
}
