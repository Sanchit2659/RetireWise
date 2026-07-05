package com.retirewise.repository;

import com.retirewise.entity.FundAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface FundAllocationRepository extends JpaRepository<FundAllocation, Long> {
    List<FundAllocation> findByAssetManagerAssetManagerIdOrderByAllocationDateDesc(Long assetManagerId);
    List<FundAllocation> findByTrusteeTrusteeIdOrderByAllocationDateDesc(Long trusteeId);

    @Query("SELECT COALESCE(SUM(f.allocatedAmount), 0) FROM FundAllocation f WHERE f.allocationStatus = 'ALLOCATED'")
    BigDecimal sumAllocatedAmount();
}
