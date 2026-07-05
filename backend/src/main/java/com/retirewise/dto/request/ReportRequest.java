package com.retirewise.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class ReportRequest {
    @NotNull  private Long portfolioId;
    @NotBlank private String reportName;
    @NotNull  private LocalDate reportingPeriodStart;
    @NotNull  private LocalDate reportingPeriodEnd;
    @NotNull  private BigDecimal totalMarketValue;
    @NotNull  private BigDecimal totalProfitLoss;
    private List<Long> holdingIds;  // holdings to include as report items
}
