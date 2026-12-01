package com.sigocp.repository;

import com.sigocp.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByIdAndTenantId(Long id, Long tenantId);

    List<Usuario> findAllByTenantId(Long tenantId);

    Optional<Usuario> findByEmailAndTenantId(String email, Long tenantId);

    /**
     * Busqueda global por email, usada unicamente durante el login ya que
     * en ese momento aun no se conoce el tenant a partir del JWT.
     */
    Optional<Usuario> findFirstByEmail(String email);

    List<Usuario> findByCuentaPrincipalIdOrId(Long principalId, Long id);

    boolean existsByEmailAndTenantId(String email, Long tenantId);
}
