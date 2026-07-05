package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "investment_transactions", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvestmentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_id")
    private Long transactionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "goal_id", nullable = false)
    private InvestmentGoal goal;

    @Column(name = "transaction_type", length = 20)
    @Enumerated(EnumType.STRING)
    private TransactionType transactionType;

    @Column(name = "amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "transaction_date")
    private LocalDateTime transactionDate;

    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    @Column(name = "upi_id", length = 100)
    private String upiId;

    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private TransactionStatus status = TransactionStatus.PENDING;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "reference_number", length = 100)
    private String referenceNumber;

    @PrePersist
    public void prePersist() {
        if (transactionDate == null) transactionDate = LocalDateTime.now();
    }

    public enum TransactionType { CONTRIBUTION, WITHDRAWAL, RETURN, ADJUSTMENT }
    public enum TransactionStatus { PENDING, SUCCESS, FAILED }
}
