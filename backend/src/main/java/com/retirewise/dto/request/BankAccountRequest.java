package com.retirewise.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class BankAccountRequest {
    @NotBlank private String accountHolderName;
    @NotBlank private String bankName;
    @NotBlank @Pattern(regexp = "\\d+", message = "Account number must be numeric") private String accountNumber;
    @NotBlank @Pattern(regexp = "[A-Z]{4}0[A-Z0-9]{6}", message = "Invalid IFSC code") private String ifscCode;
    private String branchName;
    private String accountType;  // SAVINGS or CURRENT
    @NotBlank @Pattern(regexp = "[A-Z]{5}[0-9]{4}[A-Z]", message = "Invalid PAN") private String panNumber;
    @NotBlank @Pattern(regexp = "\\d{12}", message = "Aadhaar must be 12 digits") private String aadhaarNumber;
    private String nomineeName;
    private String nomineeRelationship;
    private String fatcaCountry;
    private String sourceOfWealth;
    private Boolean isPep;
}
