package com.retirewise.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class InvestmentGoalRequest {
    @NotBlank(message = "Goal name is required")
    private String goalName;

    private String goalEmoji;

    @NotNull @DecimalMin("1000") private BigDecimal targetAmount;
    @NotNull @Future(message = "Target date must be in the future") private LocalDate targetDate;
    @NotNull @DecimalMin("100") private BigDecimal monthlyInvestableAmount;
    private BigDecimal expectedReturnPercent;
}
