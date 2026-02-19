package com.financial.ledger.service;

import com.financial.ledger.model.*;
import com.financial.ledger.repository.AccountRepository;
import com.financial.ledger.repository.LedgerEntryRepository;
import com.financial.ledger.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransferService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerEntryRepository ledgerEntryRepository;

    @Transactional(isolation = Isolation.SERIALIZABLE)
    public void transfer(UUID sourceAccountId, UUID targetAccountId, BigDecimal amount, String description) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Transfer amount must be positive");
        }
        if (sourceAccountId.equals(targetAccountId)) {
            throw new IllegalArgumentException("Cannot transfer to the same account");
        }

       
        Account sourceAccount;
        Account targetAccount;
        
        // Ensure consistent ordering
        if (sourceAccountId.compareTo(targetAccountId) < 0) {
            sourceAccount = accountRepository.findById(sourceAccountId)
                    .orElseThrow(() -> new IllegalArgumentException("Source account not found"));
            targetAccount = accountRepository.findById(targetAccountId)
                    .orElseThrow(() -> new IllegalArgumentException("Target account not found"));
        } else {
            targetAccount = accountRepository.findById(targetAccountId)
                    .orElseThrow(() -> new IllegalArgumentException("Target account not found"));
            sourceAccount = accountRepository.findById(sourceAccountId)
                    .orElseThrow(() -> new IllegalArgumentException("Source account not found"));
        }

        // 2. Check Balance
        BigDecimal sourceBalance = getBalance(sourceAccountId);
        if (sourceBalance.compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient funds");
        }

        // 3. Create Transaction Record
        Transaction transaction = Transaction.builder()
                .referenceId(UUID.randomUUID().toString())
                .description(description)
                .timestamp(LocalDateTime.now())
                .status(TransactionStatus.COMPLETED)
                .build();
        transactionRepository.save(transaction);

        // 4. Create Ledger Entries (Debit Source, Credit Target)
        // Source Account: Credit (Decrease Asset)
        LedgerEntry creditEntry = LedgerEntry.builder()
                .transaction(transaction)
                .account(sourceAccount)
                .amount(amount)
                .type(EntryType.CREDIT) // Credit decreases asset
                .build();

        // Target Account: Debit (Increase Asset)
        LedgerEntry debitEntry = LedgerEntry.builder()
                .transaction(transaction)
                .account(targetAccount)
                .amount(amount)
                .type(EntryType.DEBIT) // Debit increases asset
                .build();

        ledgerEntryRepository.save(creditEntry);
        ledgerEntryRepository.save(debitEntry);

        log.info("Transfer successful: {} from {} to {}", amount, sourceAccountId, targetAccountId);
    }

    /**
     * Calculates the balance from immutable ledger entries.
     * Balance = Sum(DEBIT) - Sum(CREDIT) for Asset Accounts.
     */
    @Transactional(readOnly = true) 
    public BigDecimal getBalance(UUID accountId) {
        BigDecimal totalDebits = ledgerEntryRepository.sumAmountByAccountIdAndType(accountId, EntryType.DEBIT);
        BigDecimal totalCredits = ledgerEntryRepository.sumAmountByAccountIdAndType(accountId, EntryType.CREDIT);
        
        if (totalDebits == null) totalDebits = BigDecimal.ZERO;
        if (totalCredits == null) totalCredits = BigDecimal.ZERO;

        return totalDebits.subtract(totalCredits);
    }
}
