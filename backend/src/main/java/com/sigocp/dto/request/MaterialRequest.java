package com.sigocp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MaterialRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    private String categoria;
    @jakarta.validation.constraints.Email
    private String emailProveedor;

    @NotBlank(message = "La unidad de medida es obligatoria")
    private String unidadMedida;

    private Boolean activo;
}
