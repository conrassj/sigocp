package com.sigocp.mapper;

import com.sigocp.dto.response.TenantResponse;
import com.sigocp.entity.Tenant;

public class TenantMapper {

    private TenantMapper() {
    }

    public static TenantResponse toResponse(Tenant tenant) {
        return TenantResponse.builder()
                .id(tenant.getId())
                .nombreEmpresa(tenant.getNombreEmpresa())
                .identificadorFiscal(tenant.getIdentificadorFiscal())
                .tipoPlan(tenant.getTipoPlan())
                .estadoPago(tenant.getEstadoPago())
                .creadoEn(tenant.getCreadoEn())
                .build();
    }
}
