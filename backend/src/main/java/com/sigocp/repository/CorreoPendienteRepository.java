package com.sigocp.repository;
import com.sigocp.entity.CorreoPendiente;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CorreoPendienteRepository extends JpaRepository<CorreoPendiente,Long>{
 List<CorreoPendiente> findTop20ByEnviadoFalseAndIntentosLessThanOrderByCreatedAtAsc(int intentos);
 List<CorreoPendiente> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);
}
