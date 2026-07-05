package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.HoldingRequest;
import com.retirewise.dto.request.ReportRequest;
import com.retirewise.entity.*;
import com.retirewise.service.AssetManagerService;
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
@RequestMapping("/asset-manager")
@RequiredArgsConstructor
@Tag(name = "Asset Manager", description = "Portfolio, holdings and report management")
public class AssetManagerController {

    private final AssetManagerService service;
    private final AuthUtil authUtil;

    @GetMapping("/dashboard")
    @Operation(summary = "Asset Manager dashboard stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(service.getDashboard(authUtil.currentAssetManagerId())));
    }

    // ── Portfolios ──────────────────────────────────────────────────────

    @GetMapping("/portfolios")
    public ResponseEntity<ApiResponse<List<Portfolio>>> portfolios() {
        return ResponseEntity.ok(ApiResponse.ok(service.getPortfolios(authUtil.currentAssetManagerId())));
    }

    @PostMapping("/portfolios")
    public ResponseEntity<ApiResponse<Portfolio>> createPortfolio(
            @RequestParam String name,
            @RequestParam(required = false) String description) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Portfolio created",
                service.createPortfolio(authUtil.currentAssetManagerId(), name, description)));
    }

    // ── Holdings ────────────────────────────────────────────────────────

    @GetMapping("/portfolios/{portfolioId}/holdings")
    @Operation(summary = "Get active holdings for a portfolio")
    public ResponseEntity<ApiResponse<List<Holding>>> holdings(@PathVariable Long portfolioId) {
        return ResponseEntity.ok(ApiResponse.ok(service.getHoldings(portfolioId, authUtil.currentAssetManagerId())));
    }

    @PostMapping("/holdings")
    @Operation(summary = "Buy / add a new holding")
    public ResponseEntity<ApiResponse<Holding>> addHolding(@Valid @RequestBody HoldingRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Holding added",
                service.addHolding(authUtil.currentAssetManagerId(), req)));
    }

    @PatchMapping("/holdings/{id}/sell")
    @Operation(summary = "Sell / close a holding position")
    public ResponseEntity<ApiResponse<Holding>> sellHolding(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Holding sold",
                service.sellHolding(id, authUtil.currentAssetManagerId())));
    }

    // ── Reports ─────────────────────────────────────────────────────────

    @GetMapping("/reports")
    @Operation(summary = "Get submitted reports")
    public ResponseEntity<ApiResponse<List<Report>>> reports() {
        return ResponseEntity.ok(ApiResponse.ok(service.getMyReports(authUtil.currentAssetManagerId())));
    }

    @PostMapping("/reports")
    @Operation(summary = "Submit a new investment report")
    public ResponseEntity<ApiResponse<Report>> submitReport(@Valid @RequestBody ReportRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Report submitted",
                service.submitReport(authUtil.currentAssetManagerId(), req)));
    }
}
