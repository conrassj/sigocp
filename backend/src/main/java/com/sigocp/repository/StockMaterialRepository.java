package com.sigocp.repository;

import com.sigocp.entity.StockMaterial;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StockMaterialRepository extends JpaRepository<StockMaterial, Long> {
    Optional<StockMaterial> findByIdAndTenantId(Long id, Long tenantId);
    List<StockMaterial> findAllByTenantId(Long tenantId);
    List<StockMaterial> findAllByObraIdAndTenantId(Long obraId, Long tenantId);
    Optional<StockMaterial> findByObraIdAndMaterialIdAndTenantId(Long obraId, Long materialId, Long tenantId);
    List<StockMaterial> findAllByTenantIdAndCantidadActualLessThanEqual(Long tenantId, java.math.BigDecimal cantidadActual);
}
