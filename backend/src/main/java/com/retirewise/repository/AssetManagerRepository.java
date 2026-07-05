package com.retirewise.repository;

import com.retirewise.entity.AssetManager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AssetManagerRepository extends JpaRepository<AssetManager, Long> {
    Optional<AssetManager> findByEmail(String email);
    boolean existsByEmail(String email);
}
