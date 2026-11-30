package com.sigocp.repository;

import com.sigocp.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByIdentificadorFiscal(String identificadorFiscal);
    boolean existsByIdentificadorFiscal(String identificadorFiscal);
}
