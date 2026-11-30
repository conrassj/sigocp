package com.sigocp.service.impl;

import com.sigocp.dto.request.CambioEstadoObraRequest;
import com.sigocp.dto.request.ObraRequest;
import com.sigocp.dto.response.ObraResponse;
import com.sigocp.entity.Obra;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.ObraMapper;
import com.sigocp.repository.ObraRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.ObraService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ObraServiceImpl implements ObraService {
    private final com.sigocp.service.ObraAccess access;


    private final com.sigocp.repository.UsuarioRepository usuarios;
    private final ObraRepository obraRepository;
    private final com.sigocp.service.CierreService cierres;
    private final com.sigocp.repository.GastoRepository gastos;

    @Override
    @Transactional
    public ObraResponse crear(ObraRequest request) {
        validar(request);
        Long tenantId = TenantContext.getTenantId();
        if("DUENO_OBRA".equals(TenantContext.getRole()))request.setDuenoId(TenantContext.getUserId());
        Obra obra = Obra.builder()
                .nombreProyecto(request.getNombreProyecto())
                .ubicacion(request.getUbicacion())
                .presupuestoInicial(request.getPresupuestoInicial())
                .fechaInicio(request.getFechaInicio())
                .creadoPor(TenantContext.getUserId())
                .build();
        obra.setFechaFin(request.getFechaFin());
        obra.setPublica(request.getPublica());
        obra.setEmpresaResponsable(request.getEmpresaResponsable());
        obra.setAvisos(request.getAvisos());
        obra.setDuenoId(request.getDuenoId());
        obra.setJefeId(request.getJefeId());
        obra.setAvance(request.getAvance());
        obra.setTenantId(tenantId);
        return ObraMapper.toResponse(obraRepository.save(obra));
    }

    @Override
    public List<ObraResponse> listar() {
        return obraRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .filter(o -> access.visible(o.getId()))
                .map(ObraMapper::toResponse)
                .toList();
    }

    @Override
    public ObraResponse obtenerPorId(Long id) {
        return ObraMapper.toResponse(buscarOFallar(id));
    }

    @Override
    @Transactional
    public ObraResponse actualizar(Long id, ObraRequest request) {
        validar(request);
        Obra obra = buscarOFallar(id);
        access.writable(id);
        if("DUENO_OBRA".equals(TenantContext.getRole()))request.setDuenoId(TenantContext.getUserId());
        obra.setNombreProyecto(request.getNombreProyecto());
        obra.setFechaFin(request.getFechaFin());
        obra.setPublica(request.getPublica());
        obra.setEmpresaResponsable(request.getEmpresaResponsable());
        obra.setAvisos(request.getAvisos());
        obra.setDuenoId(request.getDuenoId());
        obra.setJefeId(request.getJefeId());
        obra.setAvance(request.getAvance());
        
        obra.setUbicacion(request.getUbicacion());
        obra.setPresupuestoInicial(request.getPresupuestoInicial());
        obra.setFechaInicio(request.getFechaInicio());
        return ObraMapper.toResponse(obraRepository.save(obra));
    }

    @Override
    @Transactional
    public ObraResponse cambiarEstado(Long id, CambioEstadoObraRequest request) {
        buscarOFallar(id);
        Obra obra = obraRepository.lockByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow();
        if(request.getEstado()==com.sigocp.enums.EstadoObra.FINALIZADA && gastos.findAllByTenantId(TenantContext.getTenantId()).stream().anyMatch(g->id.equals(g.getObraId())&&g.getEstadoValidacion()==com.sigocp.enums.EstadoValidacionGasto.PENDIENTE)){
            if(!"ADMIN_TENANT".equals(TenantContext.getRole()))throw new com.sigocp.exception.BadRequestException("Hay gastos pendientes: solo un administrador puede autorizar el cierre");
            if(!request.isConfirmarPendientes())throw new com.sigocp.exception.BadRequestException("Confirme expresamente el cierre con gastos pendientes");
        }
        if(request.getEstado()==com.sigocp.enums.EstadoObra.FINALIZADA && obra.getEstado()!=com.sigocp.enums.EstadoObra.FINALIZADA)cierres.generar(obra);
        obra.setEstado(request.getEstado());
        if(request.getEstado()==com.sigocp.enums.EstadoObra.FINALIZADA)obra.setAvance(java.math.BigDecimal.valueOf(100));
        return ObraMapper.toResponse(obraRepository.save(obra));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        Obra obra = buscarOFallar(id);
        obraRepository.delete(obra);
    }

    private void validar(ObraRequest r){
        if(r.getFechaInicio()!=null&&r.getFechaFin()!=null&&r.getFechaFin().isBefore(r.getFechaInicio()))throw new com.sigocp.exception.BadRequestException("La entrega debe ser posterior al inicio");
        if(r.getDuenoId()!=null&&usuarios.findByIdAndTenantId(r.getDuenoId(),TenantContext.getTenantId()).filter(u->u.getRol()==com.sigocp.enums.RolUsuario.DUENO_OBRA).isEmpty())throw new com.sigocp.exception.BadRequestException("Seleccione un dueño de esta empresa");
        if(r.getJefeId()!=null&&usuarios.findByIdAndTenantId(r.getJefeId(),TenantContext.getTenantId()).filter(u->u.getRol()==com.sigocp.enums.RolUsuario.JEFE_OBRA).isEmpty())throw new com.sigocp.exception.BadRequestException("Seleccione un jefe de esta empresa");
    }
    private Obra buscarOFallar(Long id) {
        access.check(id);
        return obraRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Obra no encontrada con id: " + id));
    }
}
