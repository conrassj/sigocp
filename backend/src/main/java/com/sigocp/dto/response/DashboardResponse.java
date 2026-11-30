package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private Long obraId;
    private String nombreProyecto;
    private BigDecimal presupuestoInicial;
    private BigDecimal gastosConfirmados;
    private BigDecimal saldoDisponible;
    private BigDecimal porcentajeConsumido;
    private List<AlertaStock> alertasStock;
    private BigDecimal avance;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AlertaStock {
        private Long materialId;
        private String nombreMaterial;
        private BigDecimal cantidadActual;
        private BigDecimal cantidadMinima;
    }
}
