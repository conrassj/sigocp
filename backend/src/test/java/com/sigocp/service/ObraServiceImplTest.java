package com.sigocp.service;

import com.sigocp.dto.request.CambioEstadoObraRequest;
import com.sigocp.dto.request.ObraRequest;
import com.sigocp.dto.response.ObraResponse;
import com.sigocp.entity.Obra;
import com.sigocp.enums.EstadoObra;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.repository.ObraRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.impl.ObraServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Pruebas unitarias del servicio de Obras, incluyendo la verificacion
 * del aislamiento multi-tenant (toda operacion filtra por tenant_id
 * obtenido de TenantContext).
 */
@ExtendWith(MockitoExtension.class)
class ObraServiceImplTest {

    @Mock
    private ObraRepository obraRepository;

    @Mock private com.sigocp.service.ObraAccess access;

    @InjectMocks
    private ObraServiceImpl obraService;

    @BeforeEach
    void setUp() {
        TenantContext.setTenantId(1L);
        TenantContext.setUserId(10L);
        TenantContext.setRole("ADMIN_TENANT");
    }

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    void crear_deberiaAsignarTenantIdDelContextoActual() {
        ObraRequest request = new ObraRequest();
        request.setNombreProyecto("Edificio Central");
        request.setUbicacion("Rosario");
        request.setPresupuestoInicial(BigDecimal.valueOf(100000));
        request.setFechaInicio(LocalDate.now());

        Obra obraGuardada = Obra.builder()
                .nombreProyecto(request.getNombreProyecto())
                .ubicacion(request.getUbicacion())
                .presupuestoInicial(request.getPresupuestoInicial())
                .estado(EstadoObra.INICIADA)
                .fechaInicio(request.getFechaInicio())
                .creadoPor(10L)
                .build();
        obraGuardada.setId(1L);
        obraGuardada.setTenantId(1L);

        when(obraRepository.save(any(Obra.class))).thenReturn(obraGuardada);

        ObraResponse response = obraService.crear(request);

        assertThat(response.getTenantId()).isEqualTo(1L);
        assertThat(response.getNombreProyecto()).isEqualTo("Edificio Central");
        assertThat(response.getEstado()).isEqualTo(EstadoObra.INICIADA);
    }

    @Test
    void obtenerPorId_deberiaLanzarExcepcion_siLaObraNoPerteneceAlTenant() {
        when(obraRepository.findByIdAndTenantId(99L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> obraService.obtenerPorId(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void listar_deberiaFiltrarSiemprePorTenantIdDelContexto() {
        when(obraRepository.findAllByTenantId(1L)).thenReturn(List.of());

        List<ObraResponse> resultado = obraService.listar();

        assertThat(resultado).isEmpty();
        verify(obraRepository).findAllByTenantId(1L);
    }

    @Test
    void cambiarEstado_deberiaActualizarElEstadoDeLaObra() {
        Obra obra = Obra.builder()
                .nombreProyecto("Torre Sur")
                .presupuestoInicial(BigDecimal.valueOf(50000))
                .estado(EstadoObra.INICIADA)
                .build();
        obra.setId(5L);
        obra.setTenantId(1L);

        when(obraRepository.findByIdAndTenantId(5L, 1L)).thenReturn(Optional.of(obra));
        when(obraRepository.lockByIdAndTenantId(5L, 1L)).thenReturn(Optional.of(obra));
        when(obraRepository.save(any(Obra.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CambioEstadoObraRequest request = new CambioEstadoObraRequest();
        request.setEstado(EstadoObra.PAUSADA);

        ObraResponse response = obraService.cambiarEstado(5L, request);

        assertThat(response.getEstado()).isEqualTo(EstadoObra.PAUSADA);
    }
}
