package com.financial.ledger.service;

import com.financial.ledger.dto.PortfolioItem;
import com.financial.ledger.model.Account;
import com.financial.ledger.model.AccountType;
import com.financial.ledger.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PortfolioService {

    private final AccountRepository accountRepository;
    private final TransferService transferService; // reusing getBalance
    private final StockService stockService;

    

    public List<PortfolioItem> getPortfolio(UUID userId) {
        List<Account> accounts = accountRepository.findByOwnerId(userId);

        // Filter for INVESTMENT accounts
        List<Account> investmentAccounts = accounts.stream()
                .filter(a -> a.getType() == AccountType.INVESTMENT)
                .collect(Collectors.toList());

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<PortfolioItem>> futures = investmentAccounts.stream()
                    .map(account -> executor.submit(() -> {
                        String symbol = account.getCurrency();
                        BigDecimal quantity = transferService.getBalance(account.getId());
                        
                        // If quantity is 0, maybe skip? But showing 0 holding is fine.
                        
                        BigDecimal currentPrice = stockService.getStockPrice(symbol);
                        BigDecimal value = quantity.multiply(currentPrice).setScale(2, BigDecimal.ROUND_HALF_UP);

                        return PortfolioItem.builder()
                                .symbol(symbol)
                                .quantity(quantity)
                                .currentPrice(currentPrice)
                                .value(value)
                                .build();
                    }))
                    .collect(Collectors.toList());

            return futures.stream()
                    .map(f -> {
                        try {
                            return f.get();
                        } catch (Exception e) {
                            throw new RuntimeException(e);
                        }
                    })
                    .collect(Collectors.toList());
        }
    }
}
