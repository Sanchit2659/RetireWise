package com.retirewise.repository;

import com.retirewise.entity.Trustee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TrusteeRepository extends JpaRepository<Trustee, Long> {
    Optional<Trustee> findByTrusteeEmail(String email);
    boolean existsByTrusteeEmail(String email);
}
