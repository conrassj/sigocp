package com.sigocp.repository;

import com.sigocp.entity.HistorialModificacionGasto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistorialModificacionGastoRepository extends JpaRepository<HistorialModificacionGasto, Long> {
    List<HistorialModificacionGasto> findAllByGastoIdAndTenantIdOrderByCreatedAtDesc(Long gastoId, Long tenantId);
}
