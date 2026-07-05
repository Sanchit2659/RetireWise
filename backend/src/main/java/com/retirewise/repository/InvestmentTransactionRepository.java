package com.retirewise.repository;

import com.retirewise.entity.InvestmentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvestmentTransactionRepository extends JpaRepository<InvestmentTransaction, Long> {
    List<InvestmentTransaction> findByGoalGoalIdOrderByTransactionDateDesc(Long goalId);

    @Query("SELECT t FROM InvestmentTransaction t WHERE t.goal.user.userId = :userId ORDER BY t.transactionDate DESC")
    List<InvestmentTransaction> findAllByUserId(Long userId);

    @Query("SELECT t FROM InvestmentTransaction t WHERE t.goal.user.userId = :userId AND t.transactionType = :type ORDER BY t.transactionDate DESC")
    List<InvestmentTransaction> findByUserIdAndType(Long userId, InvestmentTransaction.TransactionType type);
}
