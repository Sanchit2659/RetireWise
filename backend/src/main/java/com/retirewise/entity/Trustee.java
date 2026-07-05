package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "trustees", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Trustee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "trustee_id")
    private Long trusteeId;

    @Column(name = "trustee_name", nullable = false, length = 150)
    private String trusteeName;

    @Column(name = "trustee_email", nullable = false, unique = true, length = 255)
    private String trusteeEmail;

    @Column(name = "trustee_password", nullable = false, length = 255)
    private String trusteePassword;

    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum Status { ACTIVE, INACTIVE }
}
