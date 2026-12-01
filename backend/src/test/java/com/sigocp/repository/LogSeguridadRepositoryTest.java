package com.sigocp.repository;

import com.sigocp.entity.LogSeguridad;
import com.sigocp.enums.TipoEventoSeguridad;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.PageRequest;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Verifica que la consulta del registro de seguridad respete la empresa,
 * el filtro opcional por tipo, el periodo y el orden por fecha.
 */
@DataJpaTest
class LogSeguridadRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private LogSeguridadRepository repository;

    private final LocalDateTime ahora = LocalDateTime.now();

    @Test
    void buscar_soloDevuelveEventosDeLaEmpresa_ordenadosDelMasReciente() {
        guardar(1L, TipoEventoSeguridad.LOGIN_EXITOSO, ahora.minusHours(2));
        guardar(1L, TipoEventoSeguridad.LOGIN_FALLIDO, ahora.minusHours(1));
        guardar(2L, TipoEventoSeguridad.LOGIN_FALLIDO, ahora);
        guardar(null, TipoEventoSeguridad.NO_AUTENTICADO, ahora);

        List<LogSeguridad> resultado = repository.buscar(1L, null, ahora.minusDays(1), PageRequest.of(0, 50));

        assertThat(resultado).extracting(LogSeguridad::getTipo)
                .containsExactly(TipoEventoSeguridad.LOGIN_FALLIDO, TipoEventoSeguridad.LOGIN_EXITOSO);
    }

    @Test
    void buscar_filtraPorTipoYPeriodo() {
        guardar(1L, TipoEventoSeguridad.ACCESO_DENEGADO, ahora.minusHours(1));
        guardar(1L, TipoEventoSeguridad.ACCESO_DENEGADO, ahora.minusDays(10));
        guardar(1L, TipoEventoSeguridad.ERROR_INTERNO, ahora.minusHours(1));

        List<LogSeguridad> resultado = repository.buscar(1L, TipoEventoSeguridad.ACCESO_DENEGADO,
                ahora.minusDays(7), PageRequest.of(0, 50));

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getTipo()).isEqualTo(TipoEventoSeguridad.ACCESO_DENEGADO);
    }

    @Test
    void eliminarAnterioresA_borraSoloLosEventosViejos() {
        guardar(1L, TipoEventoSeguridad.LOGIN_EXITOSO, ahora.minusDays(200));
        guardar(1L, TipoEventoSeguridad.LOGIN_EXITOSO, ahora.minusDays(1));

        int borrados = repository.eliminarAnterioresA(ahora.minusDays(180));

        assertThat(borrados).isEqualTo(1);
        assertThat(repository.count()).isEqualTo(1);
    }

    private void guardar(Long tenantId, TipoEventoSeguridad tipo, LocalDateTime fecha) {
        entityManager.persistAndFlush(LogSeguridad.builder()
                .tenantId(tenantId)
                .tipo(tipo)
                .fecha(fecha)
                .detalle("prueba")
                .build());
    }
}
