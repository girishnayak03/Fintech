package com.financial.ledger.service;

import com.financial.ledger.dto.SavingsGoalRequest;
import com.financial.ledger.dto.SavingsGoalResponse;
import com.financial.ledger.model.SavingsGoal;
import com.financial.ledger.model.User;
import com.financial.ledger.repository.SavingsGoalRepository;
import com.financial.ledger.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;

    @Transactional
    public SavingsGoalResponse createGoal(SavingsGoalRequest request) {
        User owner = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        SavingsGoal goal = SavingsGoal.builder()
                .owner(owner)
                .name(request.getName())
                .targetAmount(request.getTargetAmount())
                .currentAmount(BigDecimal.ZERO)
                .targetDate(request.getTargetDate())
                .build();

        return toResponse(savingsGoalRepository.save(goal));
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> getGoalsByUser(UUID userId) {
        return savingsGoalRepository.findByOwnerId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public SavingsGoalResponse contribute(UUID goalId, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Contribution amount must be positive");
        }
        SavingsGoal goal = savingsGoalRepository.findById(goalId)
                .orElseThrow(() -> new IllegalArgumentException("Savings goal not found"));

        goal.setCurrentAmount(goal.getCurrentAmount().add(amount));
        return toResponse(savingsGoalRepository.save(goal));
    }

    @Transactional
    public void deleteGoal(UUID goalId) {
        savingsGoalRepository.deleteById(goalId);
    }

    private SavingsGoalResponse toResponse(SavingsGoal goal) {
        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        double percent = goal.getTargetAmount().compareTo(BigDecimal.ZERO) == 0
                ? 0.0
                : goal.getCurrentAmount()
                      .divide(goal.getTargetAmount(), 4, RoundingMode.HALF_UP)
                      .multiply(BigDecimal.valueOf(100))
                      .doubleValue();
        boolean achieved = goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0;

        return SavingsGoalResponse.builder()
                .id(goal.getId())
                .name(goal.getName())
                .targetAmount(goal.getTargetAmount())
                .currentAmount(goal.getCurrentAmount())
                .remainingAmount(remaining.max(BigDecimal.ZERO))
                .percentComplete(Math.min(percent, 100.0))
                .targetDate(goal.getTargetDate())
                .achieved(achieved)
                .build();
    }
}
