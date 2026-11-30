package com.sigocp.service;

import com.sigocp.dto.request.TenantRequest;
import com.sigocp.dto.response.TenantResponse;

public interface TenantService {
    TenantResponse crear(TenantRequest request);
    TenantResponse obtenerPorId(Long id);
    TenantResponse actualizar(Long id, TenantRequest request);
    void eliminar(Long id);
}
