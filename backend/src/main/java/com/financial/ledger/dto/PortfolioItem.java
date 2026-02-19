package com.financial.ledger.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PortfolioItem {
    private String symbol;
    private BigDecimal quantity;
    private BigDecimal currentPrice;
    private BigDecimal value;
}
