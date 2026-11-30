package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParteDiarioResponse {
    private Long personalId;
    private java.math.BigDecimal costoManoObra;

    private Long id;
    private Long tenantId;
    private Long obraId;
    private LocalDate fecha;
    private BigDecimal horasTrabajadas;
    private String tareasRealizadas;
    private String materialConsumido;
    private Long creadoPor;
    private List<MaterialConsumidoDetalle> materialesConsumidos;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MaterialConsumidoDetalle {
        private Long materialId;
        private String nombreMaterial;
        private BigDecimal cantidad;
    }
}
