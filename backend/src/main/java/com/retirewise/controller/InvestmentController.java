package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.InvestmentGoalRequest;
import com.retirewise.dto.request.InvestmentTransactionRequest;
import com.retirewise.entity.InvestmentGoal;
import com.retirewise.entity.InvestmentTransaction;
import com.retirewise.service.InvestmentService;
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
@Tag(name = "Investment", description = "Goals and transactions for investors")
public class InvestmentController {

    private final InvestmentService investmentService;
    private final AuthUtil authUtil;

    // ── Goals ──────────────────────────────────────────────────────────────

    @GetMapping("/goals")
    @Operation(summary = "Get all goals for current user")
    public ResponseEntity<ApiResponse<List<InvestmentGoal>>> getGoals() {
        return ResponseEntity.ok(ApiResponse.ok(investmentService.getGoals(authUtil.currentUserId())));
    }

    @GetMapping("/goals/{id}")
    public ResponseEntity<ApiResponse<InvestmentGoal>> getGoal(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(investmentService.getGoal(id, authUtil.currentUserId())));
    }

    @PostMapping("/goals")
    @Operation(summary = "Create a new investment goal")
    public ResponseEntity<ApiResponse<InvestmentGoal>> createGoal(@Valid @RequestBody InvestmentGoalRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Goal created", investmentService.createGoal(authUtil.currentUserId(), req)));
    }

    @PutMapping("/goals/{id}")
    @Operation(summary = "Update an investment goal")
    public ResponseEntity<ApiResponse<InvestmentGoal>> updateGoal(@PathVariable Long id,
                                                                   @Valid @RequestBody InvestmentGoalRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Goal updated",
                investmentService.updateGoal(id, authUtil.currentUserId(), req)));
    }

    @DeleteMapping("/goals/{id}")
    @Operation(summary = "Cancel a goal")
    public ResponseEntity<ApiResponse<Void>> cancelGoal(@PathVariable Long id) {
        investmentService.cancelGoal(id, authUtil.currentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Goal cancelled"));
    }

    // ── Transactions ───────────────────────────────────────────────────────

    @GetMapping("/transactions")
    @Operation(summary = "Get all transactions for current user")
    public ResponseEntity<ApiResponse<List<InvestmentTransaction>>> getTransactions() {
        return ResponseEntity.ok(ApiResponse.ok(investmentService.getUserTransactions(authUtil.currentUserId())));
    }

    @PostMapping("/transactions")
    @Operation(summary = "Create a new investment transaction (SIP / Lump sum)")
    public ResponseEntity<ApiResponse<InvestmentTransaction>> createTransaction(
            @Valid @RequestBody InvestmentTransactionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Transaction processed",
                        investmentService.createTransaction(authUtil.currentUserId(), req)));
    }
}
