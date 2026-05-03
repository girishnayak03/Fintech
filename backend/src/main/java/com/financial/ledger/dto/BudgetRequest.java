package com.financial.ledger.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class BudgetRequest {
    private UUID userId;
    private UUID accountId;
    private String label;
    private int month;
    private int year;
    private BigDecimal limitAmount;
}
