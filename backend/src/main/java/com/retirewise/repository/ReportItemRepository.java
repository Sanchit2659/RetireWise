package com.retirewise.repository;

import com.retirewise.entity.ReportItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportItemRepository extends JpaRepository<ReportItem, Long> {
    List<ReportItem> findByReportReportId(Long reportId);
}
