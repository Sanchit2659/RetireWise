package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_flags", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "flag_id")
    private Long flagId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auditor_id", nullable = false)
    private Auditor auditor;

    @Column(name = "flag_title", nullable = false, length = 255)
    private String flagTitle;

    @Column(name = "flag_description", nullable = false)
    private String flagDescription;

    @Column(name = "severity", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Severity severity;

    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private FlagStatus status = FlagStatus.OPEN;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @Column(name = "resolution_notes")
    private String resolutionNotes;

    public enum Severity { LOW, MEDIUM, HIGH, CRITICAL }
    public enum FlagStatus { OPEN, UNDER_REVIEW, RESOLVED, CLOSED }
}
