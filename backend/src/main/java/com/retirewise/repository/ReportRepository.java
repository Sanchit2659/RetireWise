package com.retirewise.repository;

import com.retirewise.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByAssetManagerAssetManagerIdOrderByGeneratedAtDesc(Long assetManagerId);
    List<Report> findByStatusOrderByGeneratedAtDesc(Report.ReportStatus status);
    List<Report> findAllByOrderByGeneratedAtDesc();
}
