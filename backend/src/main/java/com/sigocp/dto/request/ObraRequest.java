package com.sigocp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ObraRequest {
    private java.time.LocalDate fechaFin;
    private Boolean publica;
    private String empresaResponsable;
    private String avisos;
    private Long duenoId;
    private Long jefeId;
    @jakarta.validation.constraints.DecimalMin("0") @jakarta.validation.constraints.DecimalMax("100")
    private java.math.BigDecimal avance;


    @NotBlank(message = "El nombre del proyecto es obligatorio")
    private String nombreProyecto;

    private String ubicacion;

    @NotNull(message = "El presupuesto inicial es obligatorio")
    @Positive(message = "El presupuesto inicial debe ser positivo")
    private BigDecimal presupuestoInicial;

    private LocalDate fechaInicio;
}
