package com.sigocp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sigocp.dto.request.TenantRequest;
import com.sigocp.dto.response.TenantResponse;
import com.sigocp.enums.EstadoPago;
import com.sigocp.enums.TipoPlan;
import com.sigocp.security.JwtAuthenticationFilter;
import com.sigocp.service.TenantService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Prueba de la capa web para el Modulo 1 (Tenants). El endpoint
 * POST /api/tenants es publico segun SecurityConfig, por lo que no
 * requiere JWT en este test.
 */
@WebMvcTest(controllers = TenantController.class)
@AutoConfigureMockMvc(addFilters = false)
class TenantControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TenantService tenantService;

    // Se mockea el filtro JWT para que el contexto de @WebMvcTest no
    // requiera montar toda la cadena de seguridad ni sus dependencias.
    @MockBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    // Requerido por GlobalExceptionHandler y SecurityConfig.
    @MockBean
    private com.sigocp.service.LogSeguridadService logSeguridadService;

    @Test
    void crear_deberiaRetornar201_conElTenantCreado() throws Exception {
        TenantRequest request = new TenantRequest();
        request.setNombreEmpresa("Constructora ABC");
        request.setIdentificadorFiscal("30-99999999-1");
        request.setTipoPlan(TipoPlan.BASICO);

        TenantResponse response = TenantResponse.builder()
                .id(1L)
                .nombreEmpresa("Constructora ABC")
                .identificadorFiscal("30-99999999-1")
                .tipoPlan(TipoPlan.BASICO)
                .estadoPago(EstadoPago.AL_DIA)
                .build();

        when(tenantService.crear(any(TenantRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/tenants")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nombreEmpresa").value("Constructora ABC"))
                .andExpect(jsonPath("$.identificadorFiscal").value("30-99999999-1"));
    }

    @Test
    void crear_deberiaRetornar400_siFaltaElNombreDeEmpresa() throws Exception {
        TenantRequest request = new TenantRequest();
        request.setIdentificadorFiscal("30-99999999-1");
        request.setTipoPlan(TipoPlan.BASICO);

        mockMvc.perform(post("/api/tenants")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void obtener_deberiaRetornar200_conElTenantSolicitado() throws Exception {
        TenantResponse response = TenantResponse.builder()
                .id(7L)
                .nombreEmpresa("Constructora XYZ")
                .identificadorFiscal("30-11111111-2")
                .tipoPlan(TipoPlan.EMPRESARIAL)
                .estadoPago(EstadoPago.AL_DIA)
                .build();

        when(tenantService.obtenerPorId(eq(7L))).thenReturn(response);

        mockMvc.perform(get("/api/tenants/{id}", 7L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.nombreEmpresa").value("Constructora XYZ"));
    }
}
