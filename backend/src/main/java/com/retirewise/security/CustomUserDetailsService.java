package com.retirewise.security;

import com.retirewise.repository.AssetManagerRepository;
import com.retirewise.repository.AuditorRepository;
import com.retirewise.repository.TrusteeRepository;
import com.retirewise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final TrusteeRepository trusteeRepository;
    private final AssetManagerRepository assetManagerRepository;
    private final AuditorRepository auditorRepository;

    /**
     * Username format: "email" for users, or "role:email" for other roles.
     * e.g. "trustee:admin@trust.com", "assetmanager:mgr@sbi.com", "auditor:audit@deloitte.com"
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        if (username.startsWith("trustee:")) {
            String email = username.substring(8);
            return trusteeRepository.findByTrusteeEmail(email)
                    .map(t -> new User(username, t.getTrusteePassword(),
                            List.of(new SimpleGrantedAuthority("ROLE_TRUSTEE"))))
                    .orElseThrow(() -> new UsernameNotFoundException("Trustee not found: " + email));
        }

        if (username.startsWith("assetmanager:")) {
            String email = username.substring(13);
            return assetManagerRepository.findByEmail(email)
                    .map(a -> new User(username, a.getPassword(),
                            List.of(new SimpleGrantedAuthority("ROLE_ASSET_MANAGER"))))
                    .orElseThrow(() -> new UsernameNotFoundException("Asset Manager not found: " + email));
        }

        if (username.startsWith("auditor:")) {
            String email = username.substring(8);
            return auditorRepository.findByEmail(email)
                    .map(a -> new User(username, a.getPassword(),
                            List.of(new SimpleGrantedAuthority("ROLE_AUDITOR"))))
                    .orElseThrow(() -> new UsernameNotFoundException("Auditor not found: " + email));
        }

        // Default: investor/user login by email or mobile
        return userRepository.findByEmailOrMobileNumber(username, username)
                .map(u -> new User(username, u.getPassword(),
                        List.of(new SimpleGrantedAuthority("ROLE_USER"))))
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }
}
