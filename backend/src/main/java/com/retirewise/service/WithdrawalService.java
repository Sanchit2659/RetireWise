package com.retirewise.service;

import com.retirewise.dto.request.WithdrawalDecisionRequest;
import com.retirewise.entity.*;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.exception.UnauthorizedException;
import com.retirewise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WithdrawalService {

    private final WithdrawalRequestRepository withdrawalRepo;
    private final UserRepository userRepo;
    private final TrusteeRepository trusteeRepo;
    private final NotificationService notificationService;

    public List<WithdrawalRequest> getUserWithdrawals(Long userId) {
        return withdrawalRepo.findByUserUserIdOrderByRequestDateDesc(userId);
    }

    public List<WithdrawalRequest> getPendingWithdrawals() {
        return withdrawalRepo.findByStatusOrderByRequestDateDesc(WithdrawalRequest.Status.PENDING);
    }

    public List<WithdrawalRequest> getAllWithdrawals() {
        return withdrawalRepo.findAll();
    }

    @Transactional
    public WithdrawalRequest raiseRequest(Long userId, BigDecimal amount, String reason) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        long pending = withdrawalRepo.countByStatus(WithdrawalRequest.Status.PENDING);
        if (pending >= 3)
            throw new BadRequestException("Maximum 3 pending withdrawal requests allowed at a time");

        WithdrawalRequest req = WithdrawalRequest.builder()
                .user(user)
                .requestedAmount(amount)
                .withdrawalReason(reason)
                .status(WithdrawalRequest.Status.PENDING)
                .build();
        req = withdrawalRepo.save(req);

        notificationService.sendToUser(userId,
                "Withdrawal Request Submitted",
                "Your withdrawal request for ₹" + amount + " has been submitted. Awaiting Trustee approval.",
                "WITHDRAWAL_REQUEST");

        return req;
    }

    @Transactional
    public WithdrawalRequest decide(Long withdrawalId, Long trusteeId, WithdrawalDecisionRequest req) {
        WithdrawalRequest wr = withdrawalRepo.findById(withdrawalId)
                .orElseThrow(() -> new ResourceNotFoundException("Withdrawal request", withdrawalId));

        if (wr.getStatus() != WithdrawalRequest.Status.PENDING)
            throw new BadRequestException("Withdrawal request is already " + wr.getStatus());

        Trustee trustee = trusteeRepo.findById(trusteeId)
                .orElseThrow(() -> new ResourceNotFoundException("Trustee", trusteeId));

        WithdrawalRequest.Status decision = WithdrawalRequest.Status.valueOf(req.getDecision().toUpperCase());
        wr.setStatus(decision);
        wr.setTrustee(trustee);
        wr.setRemarks(req.getRemarks());
        wr.setApprovedDate(LocalDateTime.now());
        wr = withdrawalRepo.save(wr);

        Long userId = wr.getUser().getUserId();
        String msg = decision == WithdrawalRequest.Status.APPROVED
                ? "Your withdrawal of ₹" + wr.getRequestedAmount() + " has been approved. Transfer in 5-7 days."
                : "Your withdrawal request was rejected. Reason: " + req.getRemarks();
        notificationService.sendToUser(userId, "Withdrawal " + decision, msg, "WITHDRAWAL_DECISION");

        return wr;
    }
}
