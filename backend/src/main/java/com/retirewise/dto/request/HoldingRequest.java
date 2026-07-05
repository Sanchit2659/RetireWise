package com.retirewise.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class HoldingRequest {
    @NotNull private Long portfolioId;
    @NotBlank private String assetName;
    @NotBlank private String assetType;   // Equity | Stocks | Mutual Funds | Government Bonds | Corporate Debt
    @NotNull @DecimalMin("0.0001") private BigDecimal quantity;
    @NotNull @DecimalMin("0.01")   private BigDecimal purchasePrice;
    @NotNull @DecimalMin("0.01")   private BigDecimal currentPrice;
}
