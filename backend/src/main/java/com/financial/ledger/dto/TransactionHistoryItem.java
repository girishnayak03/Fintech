package com.financial.ledger.dto;

import com.financial.ledger.model.EntryType;
import com.financial.ledger.model.TransactionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionHistoryItem {
    private UUID ledgerEntryId;
    private UUID transactionId;
    private String referenceId;
    private String description;
    private BigDecimal amount;
    private EntryType type; // DEBIT (money in) or CREDIT (money out)
    private TransactionStatus status;
    private LocalDateTime timestamp;
}
