package com.sigocp.mapper;

import com.sigocp.dto.response.MaterialResponse;
import com.sigocp.entity.Material;

public class MaterialMapper {

    private MaterialMapper() {
    }

    public static MaterialResponse toResponse(Material material) {
        return MaterialResponse.builder()
                .id(material.getId())
                .tenantId(material.getTenantId())
                .nombre(material.getNombre())
                .categoria(material.getCategoria()).emailProveedor(material.getEmailProveedor())
                .unidadMedida(material.getUnidadMedida())
                .activo(material.getActivo())
                .build();
    }
}
