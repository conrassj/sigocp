package com.sigocp.mapper;

import com.sigocp.dto.response.ParteDiarioResponse;
import com.sigocp.entity.ParteDiario;

import java.util.Collections;
import java.util.List;

public class ParteDiarioMapper {

    private ParteDiarioMapper() {
    }

    public static ParteDiarioResponse toResponse(ParteDiario parte) {
        return toResponse(parte, Collections.emptyList());
    }

    public static ParteDiarioResponse toResponse(ParteDiario parte, List<ParteDiarioResponse.MaterialConsumidoDetalle> detalle) {
        return ParteDiarioResponse.builder()
                .id(parte.getId())
                .personalId(parte.getPersonalId())
                .costoManoObra(parte.getCostoManoObra())
                .tenantId(parte.getTenantId())
                .obraId(parte.getObraId())
                .fecha(parte.getFecha())
                .horasTrabajadas(parte.getHorasTrabajadas())
                .tareasRealizadas(parte.getTareasRealizadas())
                .materialConsumido(parte.getMaterialConsumido())
                .creadoPor(parte.getCreadoPor())
                .materialesConsumidos(detalle)
                .build();
    }
}
