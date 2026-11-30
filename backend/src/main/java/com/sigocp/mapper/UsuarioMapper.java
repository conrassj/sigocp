package com.sigocp.mapper;

import com.sigocp.dto.response.UsuarioResponse;
import com.sigocp.entity.Usuario;

public class UsuarioMapper {

    private UsuarioMapper() {
    }

    public static UsuarioResponse toResponse(Usuario usuario) {
        return UsuarioResponse.builder()
                .id(usuario.getId())
                .tenantId(usuario.getTenantId())
                .nombre(usuario.getNombre())
                .email(usuario.getEmail()).telefono(usuario.getTelefono()).dobleFactor(usuario.getDobleFactor())
                .rol(usuario.getRol())
                .activo(usuario.getActivo())
                .build();
    }
}
