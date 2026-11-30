package com.sigocp.service.impl;

import com.sigocp.dto.request.ActividadObraRequest;
import com.sigocp.dto.response.ActividadObraResponse;
import com.sigocp.entity.ActividadObra;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.ActividadObraMapper;
import com.sigocp.repository.ActividadObraRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.ActividadObraService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ActividadObraServiceImpl implements ActividadObraService {

    private final ActividadObraRepository actividadObraRepository;

    @Override
    @Transactional
    public ActividadObraResponse crear(ActividadObraRequest request) {
        ActividadObra actividad = ActividadObra.builder()
                .nombre(request.getNombre())
                .unidadMedida(request.getUnidadMedida())
                .build();
        actividad.setTenantId(TenantContext.getTenantId());
        return ActividadObraMapper.toResponse(actividadObraRepository.save(actividad));
    }

    @Override
    public List<ActividadObraResponse> listar() {
        return actividadObraRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .map(ActividadObraMapper::toResponse)
                .toList();
    }

    @Override
    public ActividadObraResponse obtenerPorId(Long id) {
        return ActividadObraMapper.toResponse(buscarOFallar(id));
    }

    @Override
    @Transactional
    public ActividadObraResponse actualizar(Long id, ActividadObraRequest request) {
        ActividadObra actividad = buscarOFallar(id);
        actividad.setNombre(request.getNombre());
        actividad.setUnidadMedida(request.getUnidadMedida());
        return ActividadObraMapper.toResponse(actividadObraRepository.save(actividad));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        actividadObraRepository.delete(buscarOFallar(id));
    }

    private ActividadObra buscarOFallar(Long id) {
        return actividadObraRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Actividad de obra no encontrada con id: " + id));
    }
}
