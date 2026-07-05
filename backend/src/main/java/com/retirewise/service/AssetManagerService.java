package com.retirewise.service;

import com.retirewise.dto.request.HoldingRequest;
import com.retirewise.dto.request.ReportRequest;
import com.retirewise.entity.*;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.exception.UnauthorizedException;
import com.retirewise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
@RequiredArgsConstructor
public class AssetManagerService {

    private final PortfolioRepository portfolioRepo;
    private final HoldingRepository holdingRepo;
    private final ReportRepository reportRepo;
    private final ReportItemRepository reportItemRepo;
    private final AssetManagerRepository assetManagerRepo;
    private final FundAllocationRepository allocationRepo;
    private final NotificationService notificationService;

    // ── Portfolio ─────────────────────────────────────────────────────────

    public List<Portfolio> getPortfolios(Long amId) {
        return portfolioRepo.findByAssetManagerAssetManagerId(amId);
    }

    @Transactional
    public Portfolio createPortfolio(Long amId, String name, String description) {
        AssetManager am = assetManagerRepo.findById(amId)
                .orElseThrow(() -> new ResourceNotFoundException("Asset Manager", amId));
        return portfolioRepo.save(Portfolio.builder()
                .assetManager(am).portfolioName(name)
                .portfolioDescription(description)
                .totalMarketValue(BigDecimal.ZERO)
                .totalProfitLoss(BigDecimal.ZERO).build());
    }

    // ── Holdings ──────────────────────────────────────────────────────────

    public List<Holding> getHoldings(Long portfolioId, Long amId) {
        Portfolio p = portfolioRepo.findByPortfolioIdAndAssetManagerAssetManagerId(portfolioId, amId)
                .orElseThrow(() -> new UnauthorizedException("Portfolio not found or not yours"));
        return holdingRepo.findByPortfolioPortfolioIdAndIsSoldFalse(portfolioId);
    }

    @Transactional
    public Holding addHolding(Long amId, HoldingRequest req) {
        Portfolio portfolio = portfolioRepo.findByPortfolioIdAndAssetManagerAssetManagerId(req.getPortfolioId(), amId)
                .orElseThrow(() -> new UnauthorizedException("Portfolio not found or not yours"));

        Holding h = Holding.builder()
                .portfolio(portfolio)
                .assetName(req.getAssetName())
                .assetType(req.getAssetType())
                .quantity(req.getQuantity())
                .purchasePrice(req.getPurchasePrice())
                .currentPrice(req.getCurrentPrice())
                .marketValue(req.getCurrentPrice().multiply(req.getQuantity()))
                .gainLoss(req.getCurrentPrice().subtract(req.getPurchasePrice()).multiply(req.getQuantity()))
                .isSold(false).build();
        h = holdingRepo.save(h);

        // Recalculate portfolio totals
        recalculatePortfolio(portfolio);
        return h;
    }

    @Transactional
    public Holding sellHolding(Long holdingId, Long amId) {
        Holding h = holdingRepo.findById(holdingId)
                .orElseThrow(() -> new ResourceNotFoundException("Holding", holdingId));
        if (!h.getPortfolio().getAssetManager().getAssetManagerId().equals(amId))
            throw new UnauthorizedException("This holding does not belong to you");
        if (h.getIsSold()) throw new BadRequestException("Holding already sold");
        h.setIsSold(true);
        h = holdingRepo.save(h);
        recalculatePortfolio(h.getPortfolio());
        return h;
    }

    private void recalculatePortfolio(Portfolio p) {
        BigDecimal totalValue = holdingRepo.sumMarketValueByAssetManager(p.getAssetManager().getAssetManagerId());
        BigDecimal totalPnL   = holdingRepo.sumGainLossByAssetManager(p.getAssetManager().getAssetManagerId());
        p.setTotalMarketValue(totalValue != null ? totalValue : BigDecimal.ZERO);
        p.setTotalProfitLoss(totalPnL   != null ? totalPnL   : BigDecimal.ZERO);
        portfolioRepo.save(p);
    }

    // ── Reports ───────────────────────────────────────────────────────────

    public List<Report> getMyReports(Long amId) {
        return reportRepo.findByAssetManagerAssetManagerIdOrderByGeneratedAtDesc(amId);
    }

    @Transactional
    public Report submitReport(Long amId, ReportRequest req) {
        AssetManager am = assetManagerRepo.findById(amId)
                .orElseThrow(() -> new ResourceNotFoundException("Asset Manager", amId));
        Portfolio portfolio = portfolioRepo.findByPortfolioIdAndAssetManagerAssetManagerId(req.getPortfolioId(), amId)
                .orElseThrow(() -> new UnauthorizedException("Portfolio not found or not yours"));

        Report report = Report.builder()
                .assetManager(am).portfolio(portfolio)
                .reportName(req.getReportName())
                .reportingPeriodStart(req.getReportingPeriodStart())
                .reportingPeriodEnd(req.getReportingPeriodEnd())
                .totalMarketValue(req.getTotalMarketValue())
                .totalProfitLoss(req.getTotalProfitLoss())
                .status(Report.ReportStatus.PENDING)
                .build();
        report = reportRepo.save(report);

        // Create report items from holdings
        if (req.getHoldingIds() != null && !req.getHoldingIds().isEmpty()) {
            List<ReportItem> items = new ArrayList<>();
            for (Long hId : req.getHoldingIds()) {
                holdingRepo.findById(hId).ifPresent(h -> items.add(ReportItem.builder()
                        .report(report).holding(h)
                        .assetName(h.getAssetName())
                        .quantity(h.getQuantity())
                        .marketValue(h.getMarketValue())
                        .gainLoss(h.getGainLoss()).build()));
            }
            reportItemRepo.saveAll(items);
        }

        notificationService.sendToAllTrustees(
                "New Report Submitted",
                am.getManagerName() + " submitted report: " + req.getReportName(),
                "REPORT_SUBMITTED");

        return report;
    }

    public Map<String, Object> getDashboard(Long amId) {
        Map<String, Object> stats = new HashMap<>();
        List<FundAllocation> allocations = allocationRepo.findByAssetManagerAssetManagerIdOrderByAllocationDateDesc(amId);
        BigDecimal totalAllocated = allocations.stream()
                .map(FundAllocation::getAllocatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("allocatedCapital", totalAllocated);
        stats.put("currentPortfolioValue", holdingRepo.sumMarketValueByAssetManager(amId));
        stats.put("netProfitLoss", holdingRepo.sumGainLossByAssetManager(amId));
        stats.put("mandates", allocations);
        return stats;
    }
}
