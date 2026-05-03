package com.financial.ledger.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthlySpendingItem {
    private int year;
    private int month;
    private String monthLabel; // e.g. "Jan 2025"
    private BigDecimal amount;
}
