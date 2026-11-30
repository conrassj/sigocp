package com.sigocp.repository;

import com.sigocp.entity.ParteDiario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ParteDiarioRepository extends JpaRepository<ParteDiario, Long> {
    Optional<ParteDiario> findByIdAndTenantId(Long id, Long tenantId);
    List<ParteDiario> findAllByTenantId(Long tenantId);
    List<ParteDiario> findAllByObraIdAndTenantId(Long obraId, Long tenantId);
}
