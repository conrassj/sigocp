package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaterialResponse {
    private Long id;
    private Long tenantId;
    private String nombre;
    private String categoria;
    private String emailProveedor;
    private String unidadMedida;
    private Boolean activo;
}
