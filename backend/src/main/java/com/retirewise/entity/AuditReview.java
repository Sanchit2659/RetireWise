package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_reviews", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "review_id")
    private Long reviewId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auditor_id", nullable = false)
    private Auditor auditor;

    @Column(name = "decision", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Decision decision;

    @Column(name = "review_comments")
    private String reviewComments;

    @CreationTimestamp
    @Column(name = "review_date", updatable = false)
    private LocalDateTime reviewDate;

    public enum Decision { APPROVED, REJECTED, FLAGGED }
}
