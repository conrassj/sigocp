package com.sigocp.mapper;

import com.sigocp.dto.response.PersonalCampoResponse;
import com.sigocp.entity.PersonalCampo;

public class PersonalCampoMapper {

    private PersonalCampoMapper() {
    }

    public static PersonalCampoResponse toResponse(PersonalCampo personal) {
        return PersonalCampoResponse.builder()
                .id(personal.getId())
                .valorHora(personal.getValorHora())
                .obraId(personal.getObraId())
                .usuarioId(personal.getUsuarioId())
                .tenantId(personal.getTenantId())
                .nombre(personal.getNombre())
                .apellido(personal.getApellido())
                .dni(personal.getDni())
                .categoria(personal.getCategoria())
                .build();
    }
}
