package com.retirewise.service;

import com.retirewise.dto.request.BankAccountRequest;
import com.retirewise.dto.request.UserProfileRequest;
import com.retirewise.entity.BankAccount;
import com.retirewise.entity.User;
import com.retirewise.entity.UserProfile;
import com.retirewise.exception.BadRequestException;
import com.retirewise.exception.ResourceNotFoundException;
import com.retirewise.repository.BankAccountRepository;
import com.retirewise.repository.UserProfileRepository;
import com.retirewise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final BankAccountRepository bankAccountRepository;

    public User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    @Transactional
    public UserProfile saveProfile(Long userId, UserProfileRequest req) {
        User user = getUser(userId);
        UserProfile profile = userProfileRepository.findByUserUserId(userId)
                .orElse(UserProfile.builder().user(user).build());

        profile.setDateOfBirth(req.getDateOfBirth());
        profile.setGender(req.getGender());
        profile.setMaritalStatus(req.getMaritalStatus());
        profile.setDependentsCount(req.getDependentsCount());
        profile.setNationality(req.getNationality());
        profile.setAddress(req.getAddress());
        profile.setCity(req.getCity());
        profile.setState(req.getState());
        profile.setCountry(req.getCountry());
        profile.setPostalCode(req.getPostalCode());
        profile.setEmploymentStatus(req.getEmploymentStatus());
        profile.setOccupation(req.getOccupation());
        profile.setCompanyName(req.getCompanyName());
        profile.setAnnualSalary(req.getAnnualSalary());
        profile.setWorkExperienceYears(req.getWorkExperienceYears());
        profile.setMonthlyIncome(req.getMonthlyIncome());
        profile.setMonthlySavings(req.getMonthlySavings());
        profile.setMonthlyExpenses(req.getMonthlyExpenses());
        profile.setTotalSavingsInvestments(req.getTotalSavingsInvestments());
        profile.setRiskAppetite(req.getRiskAppetite());
        profile.setDesiredRetirementAge(req.getDesiredRetirementAge());

        return userProfileRepository.save(profile);
    }

    public UserProfile getProfile(Long userId) {
        return userProfileRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for user " + userId));
    }

    @Transactional
    public BankAccount saveBankAccount(Long userId, BankAccountRequest req) {
        User user = getUser(userId);

        if (bankAccountRepository.existsByAccountNumber(req.getAccountNumber())) {
            // allow update for same user
            BankAccount existing = bankAccountRepository.findByUserUserId(userId).orElse(null);
            if (existing == null || !existing.getAccountNumber().equals(req.getAccountNumber()))
                throw new BadRequestException("Account number already linked to another user");
        }

        BankAccount account = bankAccountRepository.findByUserUserId(userId)
                .orElse(BankAccount.builder().user(user).build());

        account.setAccountHolderName(req.getAccountHolderName());
        account.setBankName(req.getBankName());
        account.setAccountNumber(req.getAccountNumber());
        account.setIfscCode(req.getIfscCode());
        account.setBranchName(req.getBranchName());
        account.setAccountType(BankAccount.AccountType.valueOf(
                req.getAccountType() != null ? req.getAccountType().toUpperCase() : "SAVINGS"));
        account.setPanNumber(req.getPanNumber().toUpperCase());
        account.setAadhaarNumber(req.getAadhaarNumber());
        account.setNomineeName(req.getNomineeName());
        account.setNomineeRelationship(req.getNomineeRelationship());
        account.setFatcaCountry(req.getFatcaCountry());
        account.setSourceOfWealth(req.getSourceOfWealth());
        account.setIsPep(req.getIsPep() != null ? req.getIsPep() : false);
        account.setVerificationStatus(BankAccount.VerificationStatus.PENDING);

        return bankAccountRepository.save(account);
    }

    public BankAccount getBankAccount(Long userId) {
        return bankAccountRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bank account not found for user " + userId));
    }
}
