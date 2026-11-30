package com.sigocp.dto.request;

import com.sigocp.enums.TipoMovimientoStock;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class StockMovimientoRequest {

    @NotNull(message = "El obraId es obligatorio")
    private Long obraId;

    @NotNull(message = "El materialId es obligatorio")
    private Long materialId;

    @NotNull(message = "El tipo de movimiento es obligatorio")
    private TipoMovimientoStock tipo;

    @NotNull(message = "La cantidad es obligatoria")
    @Positive(message = "La cantidad debe ser positiva")
    private BigDecimal cantidad;

    /**
     * Cantidad minima a definir/actualizar para la obra+material.
     * Opcional: solo se usa la primera vez o cuando se desea modificar el umbral.
     */
    @jakarta.validation.constraints.PositiveOrZero
    private BigDecimal cantidadMinima;

    private String observacion;
}
