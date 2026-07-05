package com.retirewise.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class RaiseWithdrawalRequest {

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "100", message = "Minimum withdrawal amount is ₹100")
    private BigDecimal requestedAmount;

    @NotBlank(message = "Reason is required")
    private String withdrawalReason;
}
