package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "report_items", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ReportItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_item_id")
    private Long reportItemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "holding_id", nullable = false)
    private Holding holding;

    @Column(name = "asset_name", nullable = false, length = 150)
    private String assetName;

    @Column(name = "quantity", nullable = false, precision = 15, scale = 4)
    private BigDecimal quantity;

    @Column(name = "market_value", nullable = false, precision = 15, scale = 2)
    private BigDecimal marketValue;

    @Column(name = "gain_loss", nullable = false, precision = 15, scale = 2)
    private BigDecimal gainLoss;

    @Column(name = "remarks")
    private String remarks;
}
