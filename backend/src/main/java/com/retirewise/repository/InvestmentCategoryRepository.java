package com.retirewise.repository;

import com.retirewise.entity.InvestmentCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InvestmentCategoryRepository extends JpaRepository<InvestmentCategory, Long> {
    Optional<InvestmentCategory> findByCategoryNameIgnoreCase(String name);
    boolean existsByCategoryNameIgnoreCase(String name);
}
