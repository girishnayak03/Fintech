package com.financial.ledger.service;

import com.financial.ledger.dto.MonthlySpendingItem;
import com.financial.ledger.model.EntryType;
import com.financial.ledger.repository.LedgerEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final LedgerEntryRepository ledgerEntryRepository;
    private final TransferService transferService;

    @Transactional(readOnly = true)
    public List<MonthlySpendingItem> getMonthlySpending(UUID accountId) {
        List<Object[]> rows = ledgerEntryRepository.findMonthlyCreditsByAccountId(accountId);

        return rows.stream().map(row -> {
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            BigDecimal amount = new BigDecimal(row[2].toString());
            String label = Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + year;
            return new MonthlySpendingItem(year, month, label, amount);
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AccountSummary getAccountSummary(UUID accountId) {
        BigDecimal totalIn = ledgerEntryRepository.sumAmountByAccountIdAndType(accountId, EntryType.DEBIT);
        BigDecimal totalOut = ledgerEntryRepository.sumAmountByAccountIdAndType(accountId, EntryType.CREDIT);
        if (totalIn == null) totalIn = BigDecimal.ZERO;
        if (totalOut == null) totalOut = BigDecimal.ZERO;

        BigDecimal balance = transferService.getBalance(accountId);
        return new AccountSummary(totalIn, totalOut, balance);
    }

    public record AccountSummary(BigDecimal totalIn, BigDecimal totalOut, BigDecimal balance) {}
}
