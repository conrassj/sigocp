package com.sigocp.dto.request;

import com.sigocp.enums.EstadoPago;
import com.sigocp.enums.TipoPlan;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TenantRequest {

    @NotBlank(message = "El nombre de la empresa es obligatorio")
    private String nombreEmpresa;

    @NotBlank(message = "El identificador fiscal es obligatorio")
    private String identificadorFiscal;

    @NotNull(message = "El tipo de plan es obligatorio")
    private TipoPlan tipoPlan;

    private EstadoPago estadoPago;
}
