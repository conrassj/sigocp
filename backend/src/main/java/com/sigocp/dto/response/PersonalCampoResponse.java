package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PersonalCampoResponse {
    private java.math.BigDecimal valorHora;
    private Long obraId;
    private Long usuarioId;

    private Long id;
    private Long tenantId;
    private String nombre;
    private String apellido;
    private String dni;
    private String categoria;
}
