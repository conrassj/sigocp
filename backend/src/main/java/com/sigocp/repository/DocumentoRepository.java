package com.sigocp.repository;

import com.sigocp.entity.Documento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentoRepository extends JpaRepository<Documento, Long> {
    List<Documento> findAllByTenantId(Long tenantId);
    Optional<Documento> findByIdAndTenantId(Long id, Long tenantId);
    List<Documento> findAllByGastoIdAndTenantId(Long gastoId, Long tenantId);
}
