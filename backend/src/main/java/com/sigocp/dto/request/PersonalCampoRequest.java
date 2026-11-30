package com.sigocp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PersonalCampoRequest {
    @jakarta.validation.constraints.PositiveOrZero
    private java.math.BigDecimal valorHora;
    private Long obraId;
    private Long usuarioId;


    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El apellido es obligatorio")
    private String apellido;

    @NotBlank(message = "El DNI es obligatorio")
    private String dni;

    private String categoria;
}
