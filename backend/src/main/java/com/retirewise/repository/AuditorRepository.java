package com.retirewise.repository;

import com.retirewise.entity.Auditor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuditorRepository extends JpaRepository<Auditor, Long> {
    Optional<Auditor> findByEmail(String email);
    boolean existsByEmail(String email);
}
