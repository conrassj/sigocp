package com.sigocp.repository;

import com.sigocp.entity.ParteDiarioMaterial;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ParteDiarioMaterialRepository extends JpaRepository<ParteDiarioMaterial, Long> {
    List<ParteDiarioMaterial> findAllByParteDiarioIdAndTenantId(Long parteDiarioId, Long tenantId);
}
