package com.sigocp.service.impl;

import com.sigocp.dto.request.MaterialRequest;
import com.sigocp.dto.response.MaterialResponse;
import com.sigocp.entity.Material;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.MaterialMapper;
import com.sigocp.repository.MaterialRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.MaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaterialServiceImpl implements MaterialService {

    private final MaterialRepository materialRepository;

    @Override
    @Transactional
    public MaterialResponse crear(MaterialRequest request) {
        Material material = Material.builder()
                .nombre(request.getNombre())
                .categoria(request.getCategoria()).emailProveedor(request.getEmailProveedor())
                .unidadMedida(request.getUnidadMedida())
                .activo(request.getActivo() != null ? request.getActivo() : true)
                .build();
        material.setTenantId(TenantContext.getTenantId());
        return MaterialMapper.toResponse(materialRepository.save(material));
    }

    @Override
    public List<MaterialResponse> listar() {
        return materialRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .map(MaterialMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public MaterialResponse actualizar(Long id, MaterialRequest request) {
        Material material = materialRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Material no encontrado con id: " + id));

        material.setNombre(request.getNombre());
        material.setCategoria(request.getCategoria());
        material.setEmailProveedor(request.getEmailProveedor());
        material.setUnidadMedida(request.getUnidadMedida());
        if (request.getActivo() != null) {
            material.setActivo(request.getActivo());
        }
        return MaterialMapper.toResponse(materialRepository.save(material));
    }
}
