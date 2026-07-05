package com.retirewise.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class WithdrawalDecisionRequest {
    @NotBlank private String decision;  // APPROVED | REJECTED
    private String remarks;
}
