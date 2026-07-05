package com.retirewise.repository;

import com.retirewise.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    List<Portfolio> findByAssetManagerAssetManagerId(Long assetManagerId);
    Optional<Portfolio> findByPortfolioIdAndAssetManagerAssetManagerId(Long portfolioId, Long assetManagerId);
}
