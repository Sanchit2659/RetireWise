package com.retirewise.repository;

import com.retirewise.entity.WithdrawalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WithdrawalRequestRepository extends JpaRepository<WithdrawalRequest, Long> {
    List<WithdrawalRequest> findByUserUserIdOrderByRequestDateDesc(Long userId);
    List<WithdrawalRequest> findByStatusOrderByRequestDateDesc(WithdrawalRequest.Status status);
    List<WithdrawalRequest> findByTrusteeTrusteeIdOrderByRequestDateDesc(Long trusteeId);
    long countByStatus(WithdrawalRequest.Status status);
}
