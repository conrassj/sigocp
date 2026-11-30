package com.sigocp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ActividadObraRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "La unidad de medida es obligatoria")
    private String unidadMedida;
}
