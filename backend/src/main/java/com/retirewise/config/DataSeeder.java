package com.retirewise.config;

import com.retirewise.entity.*;
import com.retirewise.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final TrusteeRepository trusteeRepo;
    private final AssetManagerRepository assetManagerRepo;
    private final AuditorRepository auditorRepo;
    private final InvestmentCategoryRepository categoryRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedTrustees();
        seedAssetManagers();
        seedAuditors();
        seedCategories();
        log.info("RetireWise seed data loaded.");
    }

    private void seedTrustees() {
        if (trusteeRepo.count() == 0) {
            trusteeRepo.save(Trustee.builder()
                .trusteeName("RetireWise Trust Corp")
                .trusteeEmail("trustee@retirewise.in")
                .trusteePassword(passwordEncoder.encode("Trustee@123"))
                .status(Trustee.Status.ACTIVE).build());
            log.info("Seeded: Trustee — trustee@retirewise.in / Trustee@123");
        }
    }

    private void seedAssetManagers() {
        if (assetManagerRepo.count() == 0) {
            assetManagerRepo.save(AssetManager.builder()
                .managerName("SBI Pension Funds").email("sbi@retirewise.in")
                .password(passwordEncoder.encode("Manager@123"))
                .organization("SBI Pension Funds Ltd").status(AssetManager.Status.ACTIVE).build());
            assetManagerRepo.save(AssetManager.builder()
                .managerName("LIC Pension Fund").email("lic@retirewise.in")
                .password(passwordEncoder.encode("Manager@123"))
                .organization("LIC of India").status(AssetManager.Status.ACTIVE).build());
            assetManagerRepo.save(AssetManager.builder()
                .managerName("UTI Retirement Solutions").email("uti@retirewise.in")
                .password(passwordEncoder.encode("Manager@123"))
                .organization("UTI AMC Ltd").status(AssetManager.Status.ACTIVE).build());
            log.info("Seeded: 3 Asset Managers — password: Manager@123");
        }
    }

    private void seedAuditors() {
        if (auditorRepo.count() == 0) {
            auditorRepo.save(Auditor.builder()
                .auditorName("Deloitte India").email("deloitte@retirewise.in")
                .password(passwordEncoder.encode("Auditor@123"))
                .organizationName("Deloitte Haskins & Sells LLP")
                .status(Auditor.Status.ACTIVE).build());
            auditorRepo.save(Auditor.builder()
                .auditorName("PwC India").email("pwc@retirewise.in")
                .password(passwordEncoder.encode("Auditor@123"))
                .organizationName("Price Waterhouse Coopers Pvt Ltd")
                .status(Auditor.Status.ACTIVE).build());
            log.info("Seeded: 2 Auditors — password: Auditor@123");
        }
    }

    private void seedCategories() {
        if (categoryRepo.count() == 0) {
            String[][] cats = {
                {"Equity", "Stocks and equity mutual funds"},
                {"Government Bonds", "Sovereign bonds and G-Secs"},
                {"Corporate Debt", "Corporate bonds and debentures"},
                {"Mutual Funds", "Diversified mutual fund schemes"},
                {"Stocks", "Direct equity stock investments"},
            };
            for (String[] c : cats) {
                categoryRepo.save(InvestmentCategory.builder()
                    .categoryName(c[0]).description(c[1]).build());
            }
            log.info("Seeded: 5 investment categories");
        }
    }
}
