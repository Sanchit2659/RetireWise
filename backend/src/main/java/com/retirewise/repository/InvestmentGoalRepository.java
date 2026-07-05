package com.retirewise.repository;

import com.retirewise.entity.InvestmentGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvestmentGoalRepository extends JpaRepository<InvestmentGoal, Long> {
    List<InvestmentGoal> findByUserUserIdOrderByCreatedAtDesc(Long userId);
    List<InvestmentGoal> findByUserUserIdAndGoalStatus(Long userId, InvestmentGoal.GoalStatus status);
}
