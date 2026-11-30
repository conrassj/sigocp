package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HistorialModificacionGastoResponse {
    private Long id;
    private Long gastoId;
    private Long usuarioId;
    private BigDecimal montoAnterior;
    private BigDecimal montoNuevo;
    private String motivo;
    private LocalDateTime fecha;
}
