package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.dto.request.BankAccountRequest;
import com.retirewise.dto.request.UserProfileRequest;
import com.retirewise.entity.BankAccount;
import com.retirewise.entity.User;
import com.retirewise.entity.UserProfile;
import com.retirewise.service.UserService;
import com.retirewise.util.AuthUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "User", description = "User profile and bank account management")
public class UserController {

    private final UserService userService;
    private final AuthUtil authUtil;

    @GetMapping("/me")
    @Operation(summary = "Get current user info")
    public ResponseEntity<ApiResponse<User>> me() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUser(authUtil.currentUserId())));
    }

    @GetMapping("/me/profile")
    @Operation(summary = "Get user profile")
    public ResponseEntity<ApiResponse<UserProfile>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getProfile(authUtil.currentUserId())));
    }

    @PutMapping("/me/profile")
    @Operation(summary = "Create or update user profile")
    public ResponseEntity<ApiResponse<UserProfile>> saveProfile(@Valid @RequestBody UserProfileRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Profile saved", userService.saveProfile(authUtil.currentUserId(), req)));
    }

    @GetMapping("/me/bank-account")
    @Operation(summary = "Get linked bank account")
    public ResponseEntity<ApiResponse<BankAccount>> getBankAccount() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getBankAccount(authUtil.currentUserId())));
    }

    @PutMapping("/me/bank-account")
    @Operation(summary = "Link or update bank account (4-step KYC included)")
    public ResponseEntity<ApiResponse<BankAccount>> saveBankAccount(@Valid @RequestBody BankAccountRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Bank account saved", userService.saveBankAccount(authUtil.currentUserId(), req)));
    }
}
