package com.retirewise.repository;

import com.retirewise.entity.Holding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HoldingRepository extends JpaRepository<Holding, Long> {
    List<Holding> findByPortfolioPortfolioIdAndIsSoldFalse(Long portfolioId);

    @Query("SELECT COALESCE(SUM(h.marketValue),0) FROM Holding h WHERE h.portfolio.assetManager.assetManagerId = :amId AND h.isSold = false")
    BigDecimal sumMarketValueByAssetManager(Long amId);

    @Query("SELECT COALESCE(SUM(h.gainLoss),0) FROM Holding h WHERE h.portfolio.assetManager.assetManagerId = :amId AND h.isSold = false")
    BigDecimal sumGainLossByAssetManager(Long amId);
}
