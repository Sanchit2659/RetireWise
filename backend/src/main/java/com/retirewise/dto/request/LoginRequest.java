package com.retirewise.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Username (email or mobile) is required")
    private String username;   // email or mobile for users; email for others

    @NotBlank(message = "Password is required")
    private String password;

    // "USER" | "TRUSTEE" | "ASSET_MANAGER" | "AUDITOR" — defaults to USER
    private String role = "USER";
}
