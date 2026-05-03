package com.financial.ledger.service;

import com.financial.ledger.model.Account;
import com.financial.ledger.model.EntryType;
import com.financial.ledger.model.LedgerEntry;
import com.financial.ledger.model.Transaction;
import com.financial.ledger.model.TransactionStatus;
import com.financial.ledger.model.User;
import com.financial.ledger.repository.AccountRepository;
import com.financial.ledger.repository.LedgerEntryRepository;
import com.financial.ledger.repository.TransactionRepository;
import com.financial.ledger.repository.UserRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

@SpringBootTest
@ActiveProfiles("test")
public class TransferServiceConcurrencyTest {

    @Autowired
    private TransferService transferService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LedgerEntryRepository ledgerEntryRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;

    @Test
    public void testConcurrentTransfers() throws InterruptedException {
        // Setup
        User user = User.builder().username("testuser").password("pass").role(com.financial.ledger.model.Role.USER).build();
        userRepository.save(user);

        Account accountA = Account.builder().accountNumber("A100").name("Account A").currency("USD").type(com.financial.ledger.model.AccountType.CASH).owner(user).build();
        Account accountB = Account.builder().accountNumber("B100").name("Account B").currency("USD").type(com.financial.ledger.model.AccountType.CASH).owner(user).build();
        accountRepository.save(accountA);
        accountRepository.save(accountB);

        // Fund Account A with 1000
        BigDecimal initialBalance = new BigDecimal("1000");
        fundAccount(accountA, initialBalance);

        int numberOfThreads = 100;
        BigDecimal transferAmount = new BigDecimal("10");
        
        ExecutorService executorService = Executors.newFixedThreadPool(numberOfThreads);
        CountDownLatch latch = new CountDownLatch(1);
        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failureCount = new AtomicInteger(0);

        for (int i = 0; i < numberOfThreads; i++) {
            executorService.submit(() -> {
                try {
                    latch.await();
                    transferService.transfer(accountA.getId(), accountB.getId(), transferAmount, "Concurrent Transfer");
                    successCount.incrementAndGet();
                } catch (Exception e) {
                    failureCount.incrementAndGet();
                    // System.out.println("Transfer failed: " + e.getMessage());
                }
            });
        }

        latch.countDown();
        executorService.shutdown();
        executorService.awaitTermination(1, TimeUnit.MINUTES);

        // Verify
        BigDecimal balanceA = transferService.getBalance(accountA.getId());
        BigDecimal balanceB = transferService.getBalance(accountB.getId());

        System.out.println("Successes: " + successCount.get());
        System.out.println("Failures: " + failureCount.get());
        System.out.println("Balance A: " + balanceA);
        System.out.println("Balance B: " + balanceB);

        Assertions.assertEquals(0, balanceA.compareTo(BigDecimal.ZERO), "Balance A should be 0");
        Assertions.assertEquals(0, balanceB.compareTo(initialBalance), "Balance B should be 1000");
    }

    private void fundAccount(Account account, BigDecimal amount) {
        Transaction transaction = Transaction.builder()
                .referenceId(UUID.randomUUID().toString())
                .description("Initial Funding")
                .timestamp(LocalDateTime.now())
                .status(TransactionStatus.COMPLETED)
                .build();
        transactionRepository.save(transaction);
        
        // Debit Account (Increase Asset)
        LedgerEntry entry = LedgerEntry.builder()
                .transaction(transaction)
                .account(account)
                .amount(amount)
                .type(EntryType.DEBIT)
                .build();
        ledgerEntryRepository.save(entry);
    }
}
