package com.retirewise.util;

import com.retirewise.exception.UnauthorizedException;
import com.retirewise.repository.AssetManagerRepository;
import com.retirewise.repository.AuditorRepository;
import com.retirewise.repository.TrusteeRepository;
import com.retirewise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthUtil {

    private final UserRepository userRepository;
    private final TrusteeRepository trusteeRepository;
    private final AssetManagerRepository assetManagerRepository;
    private final AuditorRepository auditorRepository;

    private String currentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new UnauthorizedException("Not authenticated");
        return auth.getName();
    }

    public Long currentUserId() {
        String username = currentUsername();
        return userRepository.findByEmailOrMobileNumber(username, username)
                .orElseThrow(() -> new UnauthorizedException("User not found"))
                .getUserId();
    }

    public Long currentTrusteeId() {
        String username = currentUsername();
        String email = username.startsWith("trustee:") ? username.substring(8) : username;
        return trusteeRepository.findByTrusteeEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Trustee not found"))
                .getTrusteeId();
    }

    public Long currentAssetManagerId() {
        String username = currentUsername();
        String email = username.startsWith("assetmanager:") ? username.substring(13) : username;
        return assetManagerRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Asset Manager not found"))
                .getAssetManagerId();
    }

    public Long currentAuditorId() {
        String username = currentUsername();
        String email = username.startsWith("auditor:") ? username.substring(8) : username;
        return auditorRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Auditor not found"))
                .getAuditorId();
    }
}
