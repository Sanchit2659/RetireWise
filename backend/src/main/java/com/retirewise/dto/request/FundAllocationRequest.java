package com.retirewise.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class FundAllocationRequest {
    @NotNull private Long assetManagerId;
    @NotNull private Long categoryId;
    @NotNull @DecimalMin("1000") private BigDecimal allocatedAmount;
    private String notes;
}
