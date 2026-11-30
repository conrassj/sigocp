package com.sigocp.mapper;

import com.sigocp.dto.response.ObraResponse;
import com.sigocp.entity.Obra;

public class ObraMapper {

    private ObraMapper() {
    }

    public static ObraResponse toResponse(Obra obra) {
        return ObraResponse.builder()
                .id(obra.getId())
                .fechaFin(obra.getFechaFin())
                .publica(obra.getPublica())
                .empresaResponsable(obra.getEmpresaResponsable())
                .avisos(obra.getAvisos())
                .duenoId(obra.getDuenoId())
                .jefeId(obra.getJefeId())
                .avance(obra.getAvance())
                .tenantId(obra.getTenantId())
                .nombreProyecto(obra.getNombreProyecto())
                .ubicacion(obra.getUbicacion())
                .presupuestoInicial(obra.getPresupuestoInicial())
                .estado(obra.getEstado())
                .fechaInicio(obra.getFechaInicio())
                .creadoPor(obra.getCreadoPor())
                .build();
    }
}
