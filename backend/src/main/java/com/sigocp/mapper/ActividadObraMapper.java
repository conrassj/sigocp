package com.sigocp.mapper;

import com.sigocp.dto.response.ActividadObraResponse;
import com.sigocp.entity.ActividadObra;

public class ActividadObraMapper {

    private ActividadObraMapper() {
    }

    public static ActividadObraResponse toResponse(ActividadObra actividad) {
        return ActividadObraResponse.builder()
                .id(actividad.getId())
                .tenantId(actividad.getTenantId())
                .nombre(actividad.getNombre())
                .unidadMedida(actividad.getUnidadMedida())
                .build();
    }
}
