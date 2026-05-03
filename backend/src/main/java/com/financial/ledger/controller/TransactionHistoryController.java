package com.financial.ledger.controller;

import com.financial.ledger.dto.TransactionHistoryItem;
import com.financial.ledger.model.LedgerEntry;
import com.financial.ledger.repository.LedgerEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class TransactionHistoryController {

    private final LedgerEntryRepository ledgerEntryRepository;

    @GetMapping("/{accountId}/transactions")
    public ResponseEntity<List<TransactionHistoryItem>> getTransactionHistory(
            @PathVariable UUID accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<LedgerEntry> entries = ledgerEntryRepository
                .findByAccountIdOrderByTimestampDesc(accountId, PageRequest.of(page, size));

        List<TransactionHistoryItem> history = entries.stream()
                .map(e -> TransactionHistoryItem.builder()
                        .ledgerEntryId(e.getId())
                        .transactionId(e.getTransaction().getId())
                        .referenceId(e.getTransaction().getReferenceId())
                        .description(e.getTransaction().getDescription())
                        .amount(e.getAmount())
                        .type(e.getType())
                        .status(e.getTransaction().getStatus())
                        .timestamp(e.getTransaction().getTimestamp())
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(history);
    }
}
