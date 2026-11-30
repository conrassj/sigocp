package com.sigocp.service.impl;

import com.sigocp.dto.request.UsuarioRequest;
import com.sigocp.dto.response.UsuarioResponse;
import com.sigocp.entity.Usuario;
import com.sigocp.exception.ConflictException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.UsuarioMapper;
import com.sigocp.repository.UsuarioRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<UsuarioResponse> listar() {
        Long tenantId = TenantContext.getTenantId();
        return usuarioRepository.findAllByTenantId(tenantId).stream()
                .map(UsuarioMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public UsuarioResponse crear(UsuarioRequest request) {
        validarRol(request);
        Long tenantId = TenantContext.getTenantId();

        if (usuarioRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
            throw new ConflictException("Ya existe un usuario con ese email en esta empresa");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new com.sigocp.exception.BadRequestException("La contrasena es obligatoria al crear un usuario");
        }

        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre())
                .email(request.getEmail()).telefono(request.getTelefono()).dobleFactor(request.getDobleFactor())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .rol(request.getRol())
                .activo(request.getActivo() != null ? request.getActivo() : true)
                .build();
        usuario.setTenantId(tenantId);

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest request) {
        validarRol(request);
        if(id.equals(TenantContext.getUserId())&&(!request.getRol().name().equals(TenantContext.getRole())||Boolean.FALSE.equals(request.getActivo())))throw new com.sigocp.exception.BadRequestException("No puede desactivar o cambiar el rol de su propia cuenta");
        Usuario usuario = buscarOFallar(id);

        usuario.setNombre(request.getNombre());
        usuario.setEmail(request.getEmail());
        usuario.setTelefono(request.getTelefono());usuario.setDobleFactor(request.getDobleFactor());
        usuario.setRol(request.getRol());
        if (request.getActivo() != null) {
            usuario.setActivo(request.getActivo());
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        return UsuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if(id.equals(TenantContext.getUserId()))throw new com.sigocp.exception.BadRequestException("No puede eliminar su propia cuenta");
        Usuario usuario = buscarOFallar(id);
        usuarioRepository.delete(usuario);
    }

    private void validarRol(UsuarioRequest r){if(Boolean.TRUE.equals(r.getDobleFactor())&&(r.getTelefono()==null||r.getTelefono().isBlank()))throw new com.sigocp.exception.BadRequestException("El doble factor requiere teléfono internacional");if(r.getRol()==com.sigocp.enums.RolUsuario.SUPER_ADMIN)throw new com.sigocp.exception.BadRequestException("No se permite crear administradores globales desde una empresa");}
    private Usuario buscarOFallar(Long id) {
        Long tenantId = TenantContext.getTenantId();
        return usuarioRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con id: " + id));
    }
}
