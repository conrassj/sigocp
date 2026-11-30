package com.sigocp.repository;
import com.sigocp.entity.Etapa;import org.springframework.data.jpa.repository.JpaRepository;import java.util.*;
public interface EtapaRepository extends JpaRepository<Etapa,Long>{List<Etapa> findAllByTenantId(Long tenantId);Optional<Etapa> findByIdAndTenantId(Long id,Long tenantId);}
