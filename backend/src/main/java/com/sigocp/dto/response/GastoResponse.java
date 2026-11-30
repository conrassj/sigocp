package com.sigocp.dto.response;

import com.sigocp.enums.EstadoValidacionGasto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GastoResponse {
    private Long id;
    private Long tenantId;
    private Long obraId;
    private String proveedor;
    private String concepto;
    private BigDecimal monto;
    private LocalDate fechaComprobante;
    private EstadoValidacionGasto estadoValidacion;
    private String pdfFacturaUrl;
    private Long cargadoPor;
    private Long validadoPor;
    private String motivoRechazo;
}
