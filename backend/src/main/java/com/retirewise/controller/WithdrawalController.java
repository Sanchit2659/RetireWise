package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.RaiseWithdrawalRequest;
import com.retirewise.dto.request.WithdrawalDecisionRequest;
import com.retirewise.entity.WithdrawalRequest;
import com.retirewise.service.WithdrawalService;
import com.retirewise.util.AuthUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Withdrawals", description = "Withdrawal requests (user) and approvals (trustee)")
public class WithdrawalController {

    private final WithdrawalService withdrawalService;
    private final AuthUtil authUtil;

    /* ── User endpoints ──────────────────────────────────────────────── */

    @GetMapping("/withdrawals/user")
    @Operation(summary = "Get my withdrawal requests")
    public ResponseEntity<ApiResponse<List<WithdrawalRequest>>> myWithdrawals() {
        return ResponseEntity.ok(
                ApiResponse.ok(withdrawalService.getUserWithdrawals(authUtil.currentUserId())));
    }

    @PostMapping("/withdrawals/user")
    @Operation(summary = "Raise a new withdrawal request")
    public ResponseEntity<ApiResponse<WithdrawalRequest>> raise(
            @Valid @RequestBody RaiseWithdrawalRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.ok("Withdrawal request submitted",
                        withdrawalService.raiseRequest(
                                authUtil.currentUserId(),
                                req.getRequestedAmount(),
                                req.getWithdrawalReason())));
    }

    /* ── Trustee endpoints ───────────────────────────────────────────── */

    @GetMapping("/withdrawals/trustee/pending")
    @Operation(summary = "Get all pending withdrawal requests (Trustee)")
    public ResponseEntity<ApiResponse<List<WithdrawalRequest>>> pending() {
        return ResponseEntity.ok(
                ApiResponse.ok(withdrawalService.getPendingWithdrawals()));
    }

    @GetMapping("/withdrawals/trustee/all")
    @Operation(summary = "Get all withdrawal requests (Trustee)")
    public ResponseEntity<ApiResponse<List<WithdrawalRequest>>> all() {
        return ResponseEntity.ok(
                ApiResponse.ok(withdrawalService.getAllWithdrawals()));
    }

    @PatchMapping("/withdrawals/trustee/{id}/decide")
    @Operation(summary = "Approve or reject a withdrawal request")
    public ResponseEntity<ApiResponse<WithdrawalRequest>> decide(
            @PathVariable Long id,
            @Valid @RequestBody WithdrawalDecisionRequest req) {
        return ResponseEntity.ok(
                ApiResponse.ok("Decision recorded",
                        withdrawalService.decide(id, authUtil.currentTrusteeId(), req)));
    }
}
