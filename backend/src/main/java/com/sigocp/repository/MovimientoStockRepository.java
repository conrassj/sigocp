package com.sigocp.repository;

import com.sigocp.entity.MovimientoStock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MovimientoStockRepository extends JpaRepository<MovimientoStock, Long> {
    List<MovimientoStock> findAllByTenantId(Long tenantId);
    List<MovimientoStock> findAllByTenantIdAndObraIdOrderByCreatedAtDesc(Long tenantId, Long obraId);
}
