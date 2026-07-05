package com.retirewise.dto.request;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class UserProfileRequest {
    private LocalDate dateOfBirth;
    private String gender;
    private String maritalStatus;
    private Integer dependentsCount;
    private String nationality;
    private String address;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String employmentStatus;
    private String occupation;
    private String companyName;
    private BigDecimal annualSalary;
    private Integer workExperienceYears;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlySavings;
    private BigDecimal monthlyExpenses;
    private BigDecimal totalSavingsInvestments;
    private String riskAppetite;
    private Integer desiredRetirementAge;
}
