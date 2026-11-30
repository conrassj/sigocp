package com.sigocp.repository;

import com.sigocp.entity.PersonalCampo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PersonalCampoRepository extends JpaRepository<PersonalCampo, Long> {
    Optional<PersonalCampo> findByIdAndTenantId(Long id, Long tenantId);
    List<PersonalCampo> findAllByTenantId(Long tenantId);
}
