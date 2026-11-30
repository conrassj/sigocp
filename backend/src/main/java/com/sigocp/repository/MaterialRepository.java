package com.sigocp.repository;

import com.sigocp.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    Optional<Material> findByIdAndTenantId(Long id, Long tenantId);
    List<Material> findAllByTenantId(Long tenantId);
}
