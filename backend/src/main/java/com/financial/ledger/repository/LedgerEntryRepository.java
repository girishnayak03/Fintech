package com.financial.ledger.repository;

import com.financial.ledger.model.EntryType;
import com.financial.ledger.model.LedgerEntry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, UUID> {

    @Query("SELECT COALESCE(SUM(l.amount), 0) FROM LedgerEntry l WHERE l.account.id = :accountId AND l.type = :type")
    BigDecimal sumAmountByAccountIdAndType(@Param("accountId") UUID accountId, @Param("type") EntryType type);

    @Query("SELECT COALESCE(SUM(l.amount), 0) FROM LedgerEntry l WHERE l.account.id = :accountId AND l.type = :type AND l.transaction.timestamp BETWEEN :from AND :to")
    BigDecimal sumAmountByAccountIdAndTypeAndPeriod(@Param("accountId") UUID accountId, @Param("type") EntryType type,
                                                    @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    List<LedgerEntry> findByAccountId(UUID accountId);

    @Query("SELECT l FROM LedgerEntry l JOIN FETCH l.transaction t WHERE l.account.id = :accountId ORDER BY t.timestamp DESC")
    List<LedgerEntry> findByAccountIdOrderByTimestampDesc(@Param("accountId") UUID accountId, Pageable pageable);

    @Query(value = "SELECT YEAR(t.timestamp) as yr, MONTH(t.timestamp) as mo, SUM(l.amount) as total " +
                   "FROM ledger_entries l JOIN transactions t ON l.transaction_id = t.id " +
                   "WHERE l.account_id = :accountId AND l.type = 'CREDIT' " +
                   "GROUP BY YEAR(t.timestamp), MONTH(t.timestamp) " +
                   "ORDER BY yr DESC, mo DESC", nativeQuery = true)
    List<Object[]> findMonthlyCreditsByAccountId(@Param("accountId") UUID accountId);
}
