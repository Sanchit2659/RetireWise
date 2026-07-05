package com.retirewise.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AuditFlagRequest {
    @NotNull  private Long reportId;
    @NotBlank private String flagTitle;
    @NotBlank private String flagDescription;
    @NotBlank private String severity;   // LOW | MEDIUM | HIGH | CRITICAL
}
