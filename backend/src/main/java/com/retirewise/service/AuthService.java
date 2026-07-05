package com.retirewise.service;

import com.retirewise.dto.request.LoginRequest;
import com.retirewise.dto.request.RegisterRequest;
import com.retirewise.dto.response.AuthResponse;
import com.retirewise.entity.*;
import com.retirewise.exception.BadRequestException;
import com.retirewise.repository.*;
import com.retirewise.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TrusteeRepository trusteeRepository;
    private final AssetManagerRepository assetManagerRepository;
    private final AuditorRepository auditorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw new BadRequestException("Email already registered");
        if (userRepository.existsByMobileNumber(req.getMobileNumber()))
            throw new BadRequestException("Mobile number already registered");

        User user = User.builder()
                .fullName(req.getFullName())
                .email(req.getEmail())
                .mobileNumber(req.getMobileNumber())
                .password(passwordEncoder.encode(req.getPassword()))
                .accountStatus(User.AccountStatus.ACTIVE)
                .build();
        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), "ROLE_USER");
        return AuthResponse.builder()
                .token(token).role("USER")
                .userId(user.getUserId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .build();
    }

    public AuthResponse login(LoginRequest req) {
        return switch (req.getRole().toUpperCase()) {
            case "TRUSTEE"       -> loginTrustee(req);
            case "ASSET_MANAGER" -> loginAssetManager(req);
            case "AUDITOR"       -> loginAuditor(req);
            default              -> loginUser(req);
        };
    }

    private AuthResponse loginUser(LoginRequest req) {
        User user = userRepository.findByEmailOrMobileNumber(req.getUsername(), req.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword()))
            throw new BadCredentialsException("Invalid credentials");
        if (user.getAccountStatus() == User.AccountStatus.BLOCKED)
            throw new BadRequestException("Account is blocked");

        String token = jwtUtil.generateToken(user.getEmail(), "ROLE_USER");
        return AuthResponse.builder().token(token).role("USER")
                .userId(user.getUserId()).fullName(user.getFullName()).email(user.getEmail()).build();
    }

    private AuthResponse loginTrustee(LoginRequest req) {
        Trustee t = trusteeRepository.findByTrusteeEmail(req.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), t.getTrusteePassword()))
            throw new BadCredentialsException("Invalid credentials");
        String token = jwtUtil.generateToken("trustee:" + t.getTrusteeEmail(), "ROLE_TRUSTEE");
        return AuthResponse.builder().token(token).role("TRUSTEE")
                .userId(t.getTrusteeId()).fullName(t.getTrusteeName()).email(t.getTrusteeEmail()).build();
    }

    private AuthResponse loginAssetManager(LoginRequest req) {
        AssetManager am = assetManagerRepository.findByEmail(req.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), am.getPassword()))
            throw new BadCredentialsException("Invalid credentials");
        String token = jwtUtil.generateToken("assetmanager:" + am.getEmail(), "ROLE_ASSET_MANAGER");
        return AuthResponse.builder().token(token).role("ASSET_MANAGER")
                .userId(am.getAssetManagerId()).fullName(am.getManagerName()).email(am.getEmail()).build();
    }

    private AuthResponse loginAuditor(LoginRequest req) {
        Auditor a = auditorRepository.findByEmail(req.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), a.getPassword()))
            throw new BadCredentialsException("Invalid credentials");
        String token = jwtUtil.generateToken("auditor:" + a.getEmail(), "ROLE_AUDITOR");
        return AuthResponse.builder().token(token).role("AUDITOR")
                .userId(a.getAuditorId()).fullName(a.getAuditorName()).email(a.getEmail()).build();
    }
}
