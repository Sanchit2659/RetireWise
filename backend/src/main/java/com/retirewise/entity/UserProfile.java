package com.retirewise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles", schema = "dev")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "profile_id")
    private Long profileId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "gender", length = 20)
    private String gender;

    @Column(name = "nationality", length = 100)
    private String nationality;

    @Column(name = "dependents_count")
    private Integer dependentsCount = 0;

    @Column(name = "address")
    private String address;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "marital_status", length = 30)
    private String maritalStatus;

    @Column(name = "employment_status", length = 100)
    private String employmentStatus;

    @Column(name = "occupation", length = 150)
    private String occupation;

    @Column(name = "company_name", length = 150)
    private String companyName;

    @Column(name = "annual_salary", precision = 15, scale = 2)
    private BigDecimal annualSalary;

    @Column(name = "work_experience_years")
    private Integer workExperienceYears;

    @Column(name = "monthly_income", precision = 15, scale = 2)
    private BigDecimal monthlyIncome;

    @Column(name = "monthly_savings", precision = 15, scale = 2)
    private BigDecimal monthlySavings;

    @Column(name = "monthly_expenses", precision = 15, scale = 2)
    private BigDecimal monthlyExpenses;

    @Column(name = "total_savings_investments", precision = 15, scale = 2)
    private BigDecimal totalSavingsInvestments;

    @Column(name = "risk_appetite", length = 20)
    private String riskAppetite;

    @Column(name = "desired_retirement_age")
    private Integer desiredRetirementAge;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
