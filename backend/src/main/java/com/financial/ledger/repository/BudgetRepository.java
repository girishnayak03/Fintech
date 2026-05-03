package com.financial.ledger.repository;

import com.financial.ledger.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByOwnerId(UUID ownerId);
    List<Budget> findByAccountId(UUID accountId);
    Optional<Budget> findByAccountIdAndYearAndMonth(UUID accountId, int year, int month);
}
