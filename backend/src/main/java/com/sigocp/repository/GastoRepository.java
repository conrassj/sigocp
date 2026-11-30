package com.sigocp.repository;

import com.sigocp.entity.Gasto;
import com.sigocp.enums.EstadoValidacionGasto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface GastoRepository extends JpaRepository<Gasto, Long> {
    Optional<Gasto> findByIdAndTenantId(Long id, Long tenantId);
    List<Gasto> findAllByTenantId(Long tenantId);
    List<Gasto> findAllByObraIdAndTenantId(Long obraId, Long tenantId);
    List<Gasto> findAllByObraIdAndTenantIdAndEstadoValidacion(Long obraId, Long tenantId, EstadoValidacionGasto estado);

    @org.springframework.data.jpa.repository.Query(
            "select coalesce(sum(g.monto), 0) from Gasto g " +
            "where g.obraId = :obraId and g.tenantId = :tenantId and g.estadoValidacion = 'CONFIRMADO'")
    BigDecimal sumMontoConfirmadoByObra(Long obraId, Long tenantId);
}
