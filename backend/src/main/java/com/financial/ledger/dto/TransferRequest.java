package com.financial.ledger.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TransferRequest {
    private UUID sourceAccountId;
    private UUID targetAccountId;
    private BigDecimal amount;
    private String description;
}
