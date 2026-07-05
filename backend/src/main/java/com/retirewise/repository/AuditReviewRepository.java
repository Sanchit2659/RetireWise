package com.retirewise.repository;

import com.retirewise.entity.AuditReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditReviewRepository extends JpaRepository<AuditReview, Long> {
    List<AuditReview> findByAuditorAuditorIdOrderByReviewDateDesc(Long auditorId);
    List<AuditReview> findByReportReportId(Long reportId);
    boolean existsByReportReportIdAndAuditorAuditorId(Long reportId, Long auditorId);
}
