package com.sigocp.repository;
import com.sigocp.entity.CierreObra;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface CierreObraRepository extends JpaRepository<CierreObra,Long> {
 List<CierreObra> findAllByObraIdAndTenantIdOrderByCreatedAtDesc(Long obraId,Long tenantId);
 Optional<CierreObra> findByIdAndTenantId(Long id,Long tenantId);
}
