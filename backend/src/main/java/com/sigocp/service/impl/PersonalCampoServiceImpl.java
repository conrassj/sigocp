package com.sigocp.service.impl;

import com.sigocp.dto.request.PersonalCampoRequest;
import com.sigocp.dto.response.PersonalCampoResponse;
import com.sigocp.entity.PersonalCampo;
import com.sigocp.exception.ConflictException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.PersonalCampoMapper;
import com.sigocp.repository.PersonalCampoRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.PersonalCampoService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PersonalCampoServiceImpl implements PersonalCampoService {

    private final com.sigocp.service.ObraAccess access;
    private final com.sigocp.repository.UsuarioRepository usuarios;
    private final PersonalCampoRepository personalCampoRepository;

    @Override
    @Transactional
    public PersonalCampoResponse crear(PersonalCampoRequest request) {
        if(request.getObraId()!=null)access.check(request.getObraId());
        if(request.getUsuarioId()!=null&&usuarios.findByIdAndTenantId(request.getUsuarioId(),TenantContext.getTenantId()).isEmpty())throw new com.sigocp.exception.BadRequestException("Cuenta de empleado inexistente en esta empresa");
        PersonalCampo personal = PersonalCampo.builder()
                .nombre(request.getNombre())
                .apellido(request.getApellido())
                .dni(request.getDni())
                .categoria(request.getCategoria())
                .build();
        personal.setValorHora(request.getValorHora());
        personal.setObraId(request.getObraId());
        personal.setUsuarioId(request.getUsuarioId());
        personal.setTenantId(TenantContext.getTenantId());
        try {
            return PersonalCampoMapper.toResponse(personalCampoRepository.save(personal));
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Ya existe personal registrado con ese DNI en esta empresa");
        }
    }

    @Override
    public List<PersonalCampoResponse> listar() {
        return personalCampoRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .filter(p -> "ADMIN_TENANT".equals(TenantContext.getRole()) || ("OPERARIO".equals(TenantContext.getRole()) ? TenantContext.getUserId().equals(p.getUsuarioId()) : p.getObraId()!=null && access.visible(p.getObraId())))
                .map(PersonalCampoMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public PersonalCampoResponse actualizar(Long id, PersonalCampoRequest request) {
        if(request.getObraId()!=null)access.check(request.getObraId());
        if(request.getUsuarioId()!=null&&usuarios.findByIdAndTenantId(request.getUsuarioId(),TenantContext.getTenantId()).isEmpty())throw new com.sigocp.exception.BadRequestException("Cuenta de empleado inexistente en esta empresa");
        PersonalCampo personal = personalCampoRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Personal no encontrado con id: " + id));

        personal.setNombre(request.getNombre());
        personal.setValorHora(request.getValorHora());
        personal.setObraId(request.getObraId());
        personal.setUsuarioId(request.getUsuarioId());
        
        personal.setApellido(request.getApellido());
        personal.setDni(request.getDni());
        personal.setCategoria(request.getCategoria());
        return PersonalCampoMapper.toResponse(personalCampoRepository.save(personal));
    }
}
