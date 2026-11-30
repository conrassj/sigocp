package com.sigocp.dto.request;

import com.sigocp.enums.EstadoObra;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CambioEstadoObraRequest {

    @NotNull(message = "El estado es obligatorio")
    private EstadoObra estado;
    private boolean confirmarPendientes;
}
