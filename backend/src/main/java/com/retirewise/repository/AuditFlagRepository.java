package com.retirewise.repository;

import com.retirewise.entity.AuditFlag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditFlagRepository extends JpaRepository<AuditFlag, Long> {
    List<AuditFlag> findByReportReportIdOrderByCreatedAtDesc(Long reportId);
    List<AuditFlag> findByAuditorAuditorIdOrderByCreatedAtDesc(Long auditorId);
    List<AuditFlag> findByStatusOrderByCreatedAtDesc(AuditFlag.FlagStatus status);
    long countByStatus(AuditFlag.FlagStatus status);
}
