package com.sigocp.repository;

import com.sigocp.entity.Obra;
import com.sigocp.enums.EstadoObra;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Prueba de integracion con H2 en memoria que verifica el aislamiento
 * multi-tenant a nivel de repositorio: una obra creada para el
 * tenant 1 nunca debe ser visible al consultar por el tenant 2.
 */
@DataJpaTest
@org.springframework.context.annotation.Import(com.sigocp.config.JpaAuditingConfig.class)
class ObraRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private ObraRepository obraRepository;

    @Test
    void findAllByTenantId_soloDeberiaRetornarObrasDelTenantSolicitado() {
        Obra obraTenant1 = crearObra(1L, "Obra Tenant 1");
        Obra obraTenant2 = crearObra(2L, "Obra Tenant 2");
        entityManager.persistAndFlush(obraTenant1);
        entityManager.persistAndFlush(obraTenant2);

        List<Obra> resultado = obraRepository.findAllByTenantId(1L);

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getNombreProyecto()).isEqualTo("Obra Tenant 1");
    }

    @Test
    void findByIdAndTenantId_noDeberiaEncontrarObra_deOtroTenant() {
        Obra obraTenant1 = entityManager.persistAndFlush(crearObra(1L, "Obra Confidencial"));

        Optional<Obra> resultadoTenantIncorrecto = obraRepository.findByIdAndTenantId(obraTenant1.getId(), 2L);
        Optional<Obra> resultadoTenantCorrecto = obraRepository.findByIdAndTenantId(obraTenant1.getId(), 1L);

        assertThat(resultadoTenantIncorrecto).isEmpty();
        assertThat(resultadoTenantCorrecto).isPresent();
    }

    private Obra crearObra(Long tenantId, String nombre) {
        Obra obra = Obra.builder()
                .nombreProyecto(nombre)
                .ubicacion("Ubicacion de prueba")
                .presupuestoInicial(BigDecimal.valueOf(10000))
                .estado(EstadoObra.INICIADA)
                .build();
        obra.setTenantId(tenantId);
        return obra;
    }
}
