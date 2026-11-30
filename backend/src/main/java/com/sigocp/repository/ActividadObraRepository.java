package com.sigocp.repository;

import com.sigocp.entity.ActividadObra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ActividadObraRepository extends JpaRepository<ActividadObra, Long> {
    Optional<ActividadObra> findByIdAndTenantId(Long id, Long tenantId);
    List<ActividadObra> findAllByTenantId(Long tenantId);
}
