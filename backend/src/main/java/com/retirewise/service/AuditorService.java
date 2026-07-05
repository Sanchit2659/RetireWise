package com.retirewise.service;

import com.retirewise.dto.request.AuditFlagRequest;
import com.retirewise.dto.request.AuditReviewRequest;
import com.retirewise.entity.*;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
@RequiredArgsConstructor
public class AuditorService {

    private final AuditReviewRepository reviewRepo;
    private final AuditFlagRepository flagRepo;
    private final ReportRepository reportRepo;
    private final AuditorRepository auditorRepo;
    private final NotificationService notificationService;

    public Map<String, Object> getDashboard(Long auditorId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalAuditedReports", reviewRepo.findByAuditorAuditorIdOrderByReviewDateDesc(auditorId).size());
        stats.put("pendingStatements", reportRepo.findByStatusOrderByGeneratedAtDesc(Report.ReportStatus.PENDING).size());
        stats.put("activeFlags", flagRepo.countByStatus(AuditFlag.FlagStatus.OPEN));
        stats.put("pendingReports", reportRepo.findByStatusOrderByGeneratedAtDesc(Report.ReportStatus.PENDING));
        stats.put("openFlags", flagRepo.findByStatusOrderByCreatedAtDesc(AuditFlag.FlagStatus.OPEN));
        return stats;
    }

    public List<Report> getPendingReports() {
        return reportRepo.findByStatusOrderByGeneratedAtDesc(Report.ReportStatus.PENDING);
    }

    public List<Report> getAllReports() {
        return reportRepo.findAllByOrderByGeneratedAtDesc();
    }

    @Transactional
    public AuditReview submitReview(Long auditorId, AuditReviewRequest req) {
        Report report = reportRepo.findById(req.getReportId())
                .orElseThrow(() -> new ResourceNotFoundException("Report", req.getReportId()));
        Auditor auditor = auditorRepo.findById(auditorId)
                .orElseThrow(() -> new ResourceNotFoundException("Auditor", auditorId));

        if (reviewRepo.existsByReportReportIdAndAuditorAuditorId(req.getReportId(), auditorId))
            throw new BadRequestException("You have already reviewed this report");

        AuditReview.Decision decision = AuditReview.Decision.valueOf(req.getDecision().toUpperCase());

        AuditReview review = AuditReview.builder()
                .report(report).auditor(auditor)
                .decision(decision)
                .reviewComments(req.getReviewComments())
                .build();
        review = reviewRepo.save(review);

        // Update report status
        report.setStatus(switch (decision) {
            case APPROVED -> Report.ReportStatus.APPROVED;
            case REJECTED -> Report.ReportStatus.REJECTED;
            case FLAGGED  -> Report.ReportStatus.FLAGGED;
        });
        reportRepo.save(report);

        // Notify asset manager
        Long amId = report.getAssetManager().getAssetManagerId();
        notificationService.sendToAssetManager(amId,
                "Report " + decision,
                "Your report '" + report.getReportName() + "' was " + decision + " by " + auditor.getOrganizationName(),
                "AUDIT_DECISION");

        // Notify all trustees if flagged
        if (decision == AuditReview.Decision.FLAGGED) {
            notificationService.sendToAllTrustees(
                    "Audit Flag Raised",
                    "Report '" + report.getReportName() + "' flagged by " + auditor.getOrganizationName(),
                    "AUDIT_FLAG");
        }

        return review;
    }

    @Transactional
    public AuditFlag raiseFlag(Long auditorId, AuditFlagRequest req) {
        Report report = reportRepo.findById(req.getReportId())
                .orElseThrow(() -> new ResourceNotFoundException("Report", req.getReportId()));
        Auditor auditor = auditorRepo.findById(auditorId)
                .orElseThrow(() -> new ResourceNotFoundException("Auditor", auditorId));

        AuditFlag flag = AuditFlag.builder()
                .report(report).auditor(auditor)
                .flagTitle(req.getFlagTitle())
                .flagDescription(req.getFlagDescription())
                .severity(AuditFlag.Severity.valueOf(req.getSeverity().toUpperCase()))
                .status(AuditFlag.FlagStatus.OPEN)
                .build();

        // Also mark report as FLAGGED
        report.setStatus(Report.ReportStatus.FLAGGED);
        reportRepo.save(report);

        notificationService.sendToAllTrustees(
                "Compliance Flag: " + req.getFlagTitle(),
                req.getFlagDescription() + " — Severity: " + req.getSeverity(),
                "COMPLIANCE_FLAG");

        return flagRepo.save(flag);
    }

    public List<AuditFlag> getFlags(Long auditorId) {
        return flagRepo.findByAuditorAuditorIdOrderByCreatedAtDesc(auditorId);
    }

    @Transactional
    public AuditFlag resolveFlag(Long flagId, Long auditorId, String resolutionNotes) {
        AuditFlag flag = flagRepo.findById(flagId)
                .orElseThrow(() -> new ResourceNotFoundException("Flag", flagId));
        if (!flag.getAuditor().getAuditorId().equals(auditorId))
            throw new BadRequestException("This flag was not raised by you");
        flag.setStatus(AuditFlag.FlagStatus.RESOLVED);
        flag.setResolvedAt(LocalDateTime.now());
        flag.setResolutionNotes(resolutionNotes);
        return flagRepo.save(flag);
    }
}
