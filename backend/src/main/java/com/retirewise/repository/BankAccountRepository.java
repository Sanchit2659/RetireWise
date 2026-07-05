package com.retirewise.repository;

import com.retirewise.entity.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    Optional<BankAccount> findByUserUserId(Long userId);
    boolean existsByAccountNumber(String accountNumber);
}
