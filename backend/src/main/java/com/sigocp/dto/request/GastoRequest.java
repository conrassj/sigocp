package com.sigocp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class GastoRequest {

    @NotNull(message = "El obraId es obligatorio")
    private Long obraId;

    @NotBlank(message = "El proveedor es obligatorio")
    private String proveedor;

    @NotBlank(message = "El concepto es obligatorio")
    private String concepto;

    @NotNull(message = "El monto es obligatorio")
    @jakarta.validation.constraints.PositiveOrZero(message = "El monto no puede ser negativo")
    private BigDecimal monto;

    @NotNull(message = "La fecha del comprobante es obligatoria")
    private LocalDate fechaComprobante;

    private String pdfFacturaUrl;

    /**
     * Motivo de la modificacion; obligatorio unicamente cuando se
     * actualiza un gasto ya existente (se registra en el historial).
     */
    private String motivoModificacion;
}
