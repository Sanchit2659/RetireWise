package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "auditors", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Auditor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "auditor_id")
    private Long auditorId;

    @Column(name = "auditor_name", nullable = false, length = 150)
    private String auditorName;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password", nullable = false, length = 255)
    private String password;

    @Column(name = "organization_name", length = 200)
    private String organizationName;

    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum Status { ACTIVE, INACTIVE }
}
