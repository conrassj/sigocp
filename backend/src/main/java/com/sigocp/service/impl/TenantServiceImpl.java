package com.sigocp.service.impl;

import com.sigocp.dto.request.TenantRequest;
import com.sigocp.dto.response.TenantResponse;
import com.sigocp.entity.Tenant;
import com.sigocp.enums.EstadoPago;
import com.sigocp.exception.ConflictException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.TenantMapper;
import com.sigocp.repository.TenantRepository;
import com.sigocp.service.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TenantServiceImpl implements TenantService {

    private final TenantRepository tenantRepository;

    @Override
    @Transactional
    public TenantResponse crear(TenantRequest request) {
        if (tenantRepository.existsByIdentificadorFiscal(request.getIdentificadorFiscal())) {
            throw new ConflictException("Ya existe una empresa registrada con ese identificador fiscal");
        }
        Tenant tenant = Tenant.builder()
                .nombreEmpresa(request.getNombreEmpresa())
                .identificadorFiscal(request.getIdentificadorFiscal())
                .tipoPlan(request.getTipoPlan())
                .estadoPago(request.getEstadoPago() != null ? request.getEstadoPago() : EstadoPago.AL_DIA)
                .build();
        Tenant guardado = tenantRepository.save(tenant);
        return TenantMapper.toResponse(guardado);
    }

    @Override
    public TenantResponse obtenerPorId(Long id) {
        if(!id.equals(com.sigocp.security.TenantContext.getTenantId()))throw new org.springframework.security.access.AccessDeniedException("Empresa no autorizada");
        return TenantMapper.toResponse(buscarOFallar(id));
    }

    @Override
    @Transactional
    public TenantResponse actualizar(Long id, TenantRequest request) {
        if(!id.equals(com.sigocp.security.TenantContext.getTenantId()))throw new org.springframework.security.access.AccessDeniedException("Empresa no autorizada");
        Tenant tenant = buscarOFallar(id);
        tenant.setNombreEmpresa(request.getNombreEmpresa());
        tenant.setIdentificadorFiscal(request.getIdentificadorFiscal());
        tenant.setTipoPlan(request.getTipoPlan());
        if (request.getEstadoPago() != null) {
            tenant.setEstadoPago(request.getEstadoPago());
        }
        return TenantMapper.toResponse(tenantRepository.save(tenant));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if(!id.equals(com.sigocp.security.TenantContext.getTenantId()))throw new org.springframework.security.access.AccessDeniedException("Empresa no autorizada");
        Tenant tenant = buscarOFallar(id);
        tenantRepository.delete(tenant);
    }

    private Tenant buscarOFallar(Long id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa (tenant) no encontrada con id: " + id));
    }
}
