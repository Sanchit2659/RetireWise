package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.AuditFlagRequest;
import com.retirewise.dto.request.AuditReviewRequest;
import com.retirewise.entity.*;
import com.retirewise.service.AuditorService;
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
@RequestMapping("/auditor")
@RequiredArgsConstructor
@Tag(name = "Auditor", description = "Audit reviews and compliance flags")
public class AuditorController {

    private final AuditorService auditorService;
    private final AuthUtil authUtil;

    @GetMapping("/dashboard")
    @Operation(summary = "Auditor dashboard stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(auditorService.getDashboard(authUtil.currentAuditorId())));
    }

    @GetMapping("/reports/pending")
    @Operation(summary = "Get reports pending audit")
    public ResponseEntity<ApiResponse<List<Report>>> pendingReports() {
        return ResponseEntity.ok(ApiResponse.ok(auditorService.getPendingReports()));
    }

    @GetMapping("/reports")
    @Operation(summary = "Get all reports")
    public ResponseEntity<ApiResponse<List<Report>>> allReports() {
        return ResponseEntity.ok(ApiResponse.ok(auditorService.getAllReports()));
    }

    @PostMapping("/reviews")
    @Operation(summary = "Submit audit review (APPROVED / REJECTED / FLAGGED)")
    public ResponseEntity<ApiResponse<AuditReview>> submitReview(@Valid @RequestBody AuditReviewRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Review submitted",
                auditorService.submitReview(authUtil.currentAuditorId(), req)));
    }

    @GetMapping("/flags")
    @Operation(summary = "Get audit flags raised by this auditor")
    public ResponseEntity<ApiResponse<List<AuditFlag>>> flags() {
        return ResponseEntity.ok(ApiResponse.ok(auditorService.getFlags(authUtil.currentAuditorId())));
    }

    @PostMapping("/flags")
    @Operation(summary = "Raise a discrepancy / compliance flag")
    public ResponseEntity<ApiResponse<AuditFlag>> raiseFlag(@Valid @RequestBody AuditFlagRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Flag raised",
                auditorService.raiseFlag(authUtil.currentAuditorId(), req)));
    }

    @PatchMapping("/flags/{id}/resolve")
    @Operation(summary = "Resolve a flag")
    public ResponseEntity<ApiResponse<AuditFlag>> resolveFlag(
            @PathVariable Long id,
            @RequestParam String resolutionNotes) {
        return ResponseEntity.ok(ApiResponse.ok("Flag resolved",
                auditorService.resolveFlag(id, authUtil.currentAuditorId(), resolutionNotes)));
    }
}
