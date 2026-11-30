package com.sigocp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class ParteDiarioRequest {
    private Long personalId;
    private java.math.BigDecimal costoManoObra;


    @NotNull(message = "El obraId es obligatorio")
    private Long obraId;

    @NotNull(message = "La fecha es obligatoria")
    private LocalDate fecha;

    @NotNull(message = "Las horas trabajadas son obligatorias")
    @PositiveOrZero(message = "Las horas trabajadas no pueden ser negativas")
    private BigDecimal horasTrabajadas;

    private String tareasRealizadas;

    /**
     * Detalle estructurado de materiales consumidos; se descuenta
     * automaticamente del stock de la obra al crear el parte.
     */
    @jakarta.validation.Valid
    private List<ParteDiarioMaterialItem> materialesConsumidos;
}
