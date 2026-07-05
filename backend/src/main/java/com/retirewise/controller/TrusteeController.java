package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.FundAllocationRequest;
import com.retirewise.entity.FundAllocation;
import com.retirewise.entity.InvestmentCategory;
import com.retirewise.service.TrusteeService;
import com.retirewise.util.AuthUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/trustee")
@RequiredArgsConstructor
@Tag(name = "Trustee", description = "Fund allocation, oversight, and dashboard")
public class TrusteeController {

    private final TrusteeService trusteeService;
    private final AuthUtil authUtil;

    @GetMapping("/dashboard")
    @Operation(summary = "Trustee dashboard stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(trusteeService.getDashboardStats()));
    }

    @GetMapping("/allocations")
    @Operation(summary = "Get all fund allocations made by this trustee")
    public ResponseEntity<ApiResponse<List<FundAllocation>>> allocations() {
        return ResponseEntity.ok(ApiResponse.ok(trusteeService.getAllocations(authUtil.currentTrusteeId())));
    }

    @PostMapping("/allocations")
    @Operation(summary = "Allocate funds to an asset manager")
    public ResponseEntity<ApiResponse<FundAllocation>> allocate(@Valid @RequestBody FundAllocationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Funds allocated",
                trusteeService.allocateFunds(authUtil.currentTrusteeId(), req)));
    }

    @GetMapping("/categories")
    @Operation(summary = "Get all investment categories")
    public ResponseEntity<ApiResponse<List<InvestmentCategory>>> categories() {
        return ResponseEntity.ok(ApiResponse.ok(trusteeService.getCategories()));
    }

    @PostMapping("/categories")
    @Operation(summary = "Create a new investment category")
    public ResponseEntity<ApiResponse<InvestmentCategory>> createCategory(
            @RequestParam String name, @RequestParam(required = false) String description) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Category created",
                trusteeService.createCategory(name, description)));
    }
}
