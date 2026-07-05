package com.retirewise.service;

import com.retirewise.dto.request.InvestmentGoalRequest;
import com.retirewise.dto.request.InvestmentTransactionRequest;
import com.retirewise.entity.InvestmentGoal;
import com.retirewise.entity.InvestmentTransaction;
import com.retirewise.entity.User;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.exception.UnauthorizedException;
import com.retirewise.repository.InvestmentGoalRepository;
import com.retirewise.repository.InvestmentTransactionRepository;
import com.retirewise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvestmentService {

    private final InvestmentGoalRepository goalRepo;
    private final InvestmentTransactionRepository txnRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;

    // ── Goals ─────────────────────────────────────────────────────────────

    public List<InvestmentGoal> getGoals(Long userId) {
        return goalRepo.findByUserUserIdOrderByCreatedAtDesc(userId);
    }

    public InvestmentGoal getGoal(Long goalId, Long userId) {
        InvestmentGoal goal = goalRepo.findById(goalId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal", goalId));
        if (!goal.getUser().getUserId().equals(userId))
            throw new UnauthorizedException("Goal does not belong to current user");
        return goal;
    }

    @Transactional
    public InvestmentGoal createGoal(Long userId, InvestmentGoalRequest req) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        InvestmentGoal goal = InvestmentGoal.builder()
                .user(user)
                .goalName(req.getGoalName())
                .goalEmoji(req.getGoalEmoji())
                .targetAmount(req.getTargetAmount())
                .targetDate(req.getTargetDate())
                .monthlyInvestableAmount(req.getMonthlyInvestableAmount())
                .expectedReturnPercent(req.getExpectedReturnPercent())
                .achievedAmount(BigDecimal.ZERO)
                .goalStatus(InvestmentGoal.GoalStatus.ACTIVE)
                .build();
        return goalRepo.save(goal);
    }

    @Transactional
    public InvestmentGoal updateGoal(Long goalId, Long userId, InvestmentGoalRequest req) {
        InvestmentGoal goal = getGoal(goalId, userId);
        goal.setGoalName(req.getGoalName());
        goal.setGoalEmoji(req.getGoalEmoji());
        goal.setTargetAmount(req.getTargetAmount());
        goal.setTargetDate(req.getTargetDate());
        goal.setMonthlyInvestableAmount(req.getMonthlyInvestableAmount());
        goal.setExpectedReturnPercent(req.getExpectedReturnPercent());
        return goalRepo.save(goal);
    }

    @Transactional
    public void cancelGoal(Long goalId, Long userId) {
        InvestmentGoal goal = getGoal(goalId, userId);
        goal.setGoalStatus(InvestmentGoal.GoalStatus.CANCELLED);
        goalRepo.save(goal);
    }

    // ── Transactions ──────────────────────────────────────────────────────

    public List<InvestmentTransaction> getUserTransactions(Long userId) {
        return txnRepo.findAllByUserId(userId);
    }

    @Transactional
    public InvestmentTransaction createTransaction(Long userId, InvestmentTransactionRequest req) {
        InvestmentGoal goal = getGoal(req.getGoalId(), userId);
        if (goal.getGoalStatus() != InvestmentGoal.GoalStatus.ACTIVE)
            throw new BadRequestException("Cannot invest in a non-active goal");

        InvestmentTransaction.TransactionType type =
                InvestmentTransaction.TransactionType.valueOf(req.getTransactionType().toUpperCase());

        InvestmentTransaction txn = InvestmentTransaction.builder()
                .goal(goal)
                .transactionType(type)
                .amount(req.getAmount())
                .paymentMethod(req.getPaymentMethod())
                .upiId(req.getUpiId())
                .remarks(req.getRemarks())
                .status(InvestmentTransaction.TransactionStatus.SUCCESS)
                .referenceNumber("RW" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();
        txn = txnRepo.save(txn);

        // Update goal achieved amount for contributions
        if (type == InvestmentTransaction.TransactionType.CONTRIBUTION) {
            goal.setAchievedAmount(goal.getAchievedAmount().add(req.getAmount()));
            if (goal.getAchievedAmount().compareTo(goal.getTargetAmount()) >= 0)
                goal.setGoalStatus(InvestmentGoal.GoalStatus.COMPLETED);
            goalRepo.save(goal);
        }

        // Send notification
        notificationService.sendToUser(userId,
                "SIP Contribution Successful",
                "Your contribution of ₹" + req.getAmount() + " to '" + goal.getGoalName() + "' was processed.",
                "SIP_CONTRIBUTION");

        return txn;
    }
}
