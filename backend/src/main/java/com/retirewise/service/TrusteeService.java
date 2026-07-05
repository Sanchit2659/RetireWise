package com.retirewise.service;

import com.retirewise.dto.request.FundAllocationRequest;
import com.retirewise.entity.*;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TrusteeService {

    private final FundAllocationRepository allocationRepo;
    private final TrusteeRepository trusteeRepo;
    private final AssetManagerRepository assetManagerRepo;
    private final InvestmentCategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final InvestmentTransactionRepository txnRepo;
    private final WithdrawalRequestRepository withdrawalRepo;
    private final NotificationService notificationService;

    public List<FundAllocation> getAllocations(Long trusteeId) {
        return allocationRepo.findByTrusteeTrusteeIdOrderByAllocationDateDesc(trusteeId);
    }

    @Transactional
    public FundAllocation allocateFunds(Long trusteeId, FundAllocationRequest req) {
        Trustee trustee = trusteeRepo.findById(trusteeId)
                .orElseThrow(() -> new ResourceNotFoundException("Trustee", trusteeId));
        AssetManager am = assetManagerRepo.findById(req.getAssetManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("Asset Manager", req.getAssetManagerId()));
        InvestmentCategory cat = categoryRepo.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", req.getCategoryId()));

        FundAllocation allocation = FundAllocation.builder()
                .trustee(trustee)
                .assetManager(am)
                .category(cat)
                .allocatedAmount(req.getAllocatedAmount())
                .notes(req.getNotes())
                .allocationStatus(FundAllocation.AllocationStatus.ALLOCATED)
                .build();
        allocation = allocationRepo.save(allocation);

        notificationService.sendToAssetManager(am.getAssetManagerId(),
                "New Fund Allocation",
                "₹" + req.getAllocatedAmount() + " allocated to you for " + cat.getCategoryName(),
                "FUND_ALLOCATION");

        return allocation;
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepo.count());
        stats.put("totalTrustees", trusteeRepo.count());
        stats.put("totalAssetManagers", assetManagerRepo.count());
        stats.put("allocatedFunds", allocationRepo.sumAllocatedAmount());
        stats.put("pendingWithdrawals", withdrawalRepo.countByStatus(WithdrawalRequest.Status.PENDING));
        return stats;
    }

    public List<InvestmentCategory> getCategories() {
        return categoryRepo.findAll();
    }

    @Transactional
    public InvestmentCategory createCategory(String name, String description) {
        if (categoryRepo.existsByCategoryNameIgnoreCase(name))
            throw new BadRequestException("Category already exists: " + name);
        return categoryRepo.save(InvestmentCategory.builder()
                .categoryName(name).description(description).build());
    }
}
