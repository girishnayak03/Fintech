package com.financial.ledger.service;

import com.financial.ledger.dto.BudgetRequest;
import com.financial.ledger.dto.BudgetResponse;
import com.financial.ledger.model.Account;
import com.financial.ledger.model.Budget;
import com.financial.ledger.model.EntryType;
import com.financial.ledger.model.User;
import com.financial.ledger.repository.AccountRepository;
import com.financial.ledger.repository.BudgetRepository;
import com.financial.ledger.repository.LedgerEntryRepository;
import com.financial.ledger.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final LedgerEntryRepository ledgerEntryRepository;

    @Transactional
    public BudgetResponse createBudget(BudgetRequest request) {
        User owner = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        Budget budget = Budget.builder()
                .owner(owner)
                .account(account)
                .label(request.getLabel())
                .month(request.getMonth())
                .year(request.getYear())
                .limitAmount(request.getLimitAmount())
                .build();

        Budget saved = budgetRepository.save(budget);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgetsByUser(UUID userId) {
        return budgetRepository.findByOwnerId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteBudget(UUID budgetId) {
        budgetRepository.deleteById(budgetId);
    }

    private BudgetResponse toResponse(Budget budget) {
        YearMonth period = YearMonth.of(budget.getYear(), budget.getMonth());
        LocalDateTime from = period.atDay(1).atStartOfDay();
        LocalDateTime to = period.atEndOfMonth().atTime(23, 59, 59);

        BigDecimal spent = ledgerEntryRepository.sumAmountByAccountIdAndTypeAndPeriod(
                budget.getAccount().getId(), EntryType.CREDIT, from, to);
        if (spent == null) spent = BigDecimal.ZERO;

        BigDecimal remaining = budget.getLimitAmount().subtract(spent);
        double percentUsed = budget.getLimitAmount().compareTo(BigDecimal.ZERO) == 0
                ? 0.0
                : spent.divide(budget.getLimitAmount(), 4, RoundingMode.HALF_UP)
                       .multiply(BigDecimal.valueOf(100))
                       .doubleValue();

        return BudgetResponse.builder()
                .id(budget.getId())
                .accountId(budget.getAccount().getId())
                .accountName(budget.getAccount().getName())
                .label(budget.getLabel())
                .month(budget.getMonth())
                .year(budget.getYear())
                .limitAmount(budget.getLimitAmount())
                .spentAmount(spent)
                .remainingAmount(remaining)
                .percentUsed(percentUsed)
                .build();
    }
}
