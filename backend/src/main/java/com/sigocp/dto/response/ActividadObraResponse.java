package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActividadObraResponse {
    private Long id;
    private Long tenantId;
    private String nombre;
    private String unidadMedida;
}
