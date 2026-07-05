package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fund_allocations", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FundAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "allocation_id")
    private Long allocationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trustee_id", nullable = false)
    private Trustee trustee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asset_manager_id", nullable = false)
    private AssetManager assetManager;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private InvestmentCategory category;

    @Column(name = "allocated_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal allocatedAmount;

    @Column(name = "notes")
    private String notes;

    @CreationTimestamp
    @Column(name = "allocation_date", updatable = false)
    private LocalDateTime allocationDate;

    @Column(name = "allocation_status", length = 20)
    @Enumerated(EnumType.STRING)
    private AllocationStatus allocationStatus = AllocationStatus.ALLOCATED;

    public enum AllocationStatus { ALLOCATED, PARTIAL, CLOSED }
}
