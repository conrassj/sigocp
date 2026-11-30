package com.sigocp.repository;

import com.sigocp.entity.Obra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ObraRepository extends JpaRepository<Obra, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from Obra o where o.id = :id and o.tenantId = :tenantId")
    Optional<Obra> lockByIdAndTenantId(Long id,Long tenantId);
    Optional<Obra> findByIdAndTenantId(Long id, Long tenantId);
    List<Obra> findAllByTenantId(Long tenantId);
}
