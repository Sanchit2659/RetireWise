package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "asset_managers", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AssetManager {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "asset_manager_id")
    private Long assetManagerId;

    @Column(name = "manager_name", nullable = false, length = 150)
    private String managerName;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password", nullable = false, length = 255)
    private String password;

    @Column(name = "organization", length = 200)
    private String organization;

    @Column(name = "status", length = 20)
    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum Status { ACTIVE, INACTIVE }
}
