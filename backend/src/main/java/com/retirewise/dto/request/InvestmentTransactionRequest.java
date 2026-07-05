package com.retirewise.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class InvestmentTransactionRequest {
    @NotNull private Long goalId;
    @NotNull @DecimalMin("100") private BigDecimal amount;
    @NotBlank private String transactionType;   // CONTRIBUTION | WITHDRAWAL
    @NotBlank private String paymentMethod;     // UPI | NET_BANKING
    private String upiId;
    private String remarks;
}
