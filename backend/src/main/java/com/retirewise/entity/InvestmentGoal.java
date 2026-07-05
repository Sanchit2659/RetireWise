package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "investment_goals", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvestmentGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "goal_id")
    private Long goalId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "goal_name", nullable = false, length = 150)
    private String goalName;

    @Column(name = "goal_emoji", length = 10)
    private String goalEmoji;

    @Column(name = "target_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal targetAmount;

    @Column(name = "target_date", nullable = false)
    private LocalDate targetDate;

    @Column(name = "monthly_investable_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal monthlyInvestableAmount;

    @Column(name = "expected_return_percent", precision = 5, scale = 2)
    private BigDecimal expectedReturnPercent;

    @Column(name = "achieved_amount", precision = 15, scale = 2)
    private BigDecimal achievedAmount = BigDecimal.ZERO;

    @Column(name = "goal_status", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private GoalStatus goalStatus = GoalStatus.ACTIVE;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "goal", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<InvestmentTransaction> transactions;

    public enum GoalStatus { ACTIVE, COMPLETED, CANCELLED }
}
