package com.retirewise.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AuditReviewRequest {
    @NotNull  private Long reportId;
    @NotBlank private String decision;      // APPROVED | REJECTED | FLAGGED
    private String reviewComments;
}
