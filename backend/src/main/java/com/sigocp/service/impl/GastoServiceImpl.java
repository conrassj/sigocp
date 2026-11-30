package com.sigocp.service.impl;

import com.sigocp.dto.request.GastoRequest;
import com.sigocp.dto.request.RechazoGastoRequest;
import com.sigocp.dto.response.GastoResponse;
import com.sigocp.dto.response.HistorialModificacionGastoResponse;
import com.sigocp.entity.Gasto;
import com.sigocp.entity.HistorialModificacionGasto;
import com.sigocp.entity.Obra;
import com.sigocp.enums.EstadoValidacionGasto;
import com.sigocp.exception.BadRequestException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.GastoMapper;
import com.sigocp.repository.GastoRepository;
import com.sigocp.repository.HistorialModificacionGastoRepository;
import com.sigocp.repository.ObraRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.GastoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GastoServiceImpl implements GastoService {
    private final com.sigocp.service.ObraAccess access;
    private final com.sigocp.service.CorreoService correo;


    private final GastoRepository gastoRepository;
    private final ObraRepository obraRepository;
    private final HistorialModificacionGastoRepository historialRepository;

    @Override
    @Transactional
    public GastoResponse crear(GastoRequest request) {
        if(request.getMonto().signum()<=0)throw new BadRequestException("El importe inicial debe ser positivo");
        Long tenantId = TenantContext.getTenantId();
        access.writable(request.getObraId());

        Obra obra = obraRepository.findByIdAndTenantId(request.getObraId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Obra no encontrada con id: " + request.getObraId()));

        Gasto gasto = Gasto.builder()
                .obraId(obra.getId())
                .proveedor(request.getProveedor())
                .concepto(request.getConcepto())
                .monto(request.getMonto())
                .fechaComprobante(request.getFechaComprobante())
                .pdfFacturaUrl(request.getPdfFacturaUrl())
                .estadoValidacion(EstadoValidacionGasto.PENDIENTE)
                .cargadoPor(TenantContext.getUserId())
                .build();
        gasto.setTenantId(tenantId);

        return GastoMapper.toResponse(gastoRepository.save(gasto));
    }

    @Override
    public List<GastoResponse> listar() {
        return gastoRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .filter(o -> access.visible(o.getObraId()))
                .map(GastoMapper::toResponse)
                .toList();
    }

    @Override
    public GastoResponse obtenerPorId(Long id) {
        return GastoMapper.toResponse(buscarOFallar(id));
    }

    @Override
    @Transactional
    public GastoResponse actualizar(Long id, GastoRequest request) {
        Gasto gasto = buscarOFallar(id);
        access.writable(gasto.getObraId());
        if (gasto.getEstadoValidacion()==EstadoValidacionGasto.CONFIRMADO && !java.util.Set.of("ADMIN_TENANT","DUENO_OBRA").contains(TenantContext.getRole()))
            throw new org.springframework.security.access.AccessDeniedException("Solo administrador o dueño pueden modificar costos confirmados");
        if (request.getMotivoModificacion()==null || request.getMotivoModificacion().isBlank())throw new BadRequestException("Indique el motivo de la modificación");
        if(!gasto.getObraId().equals(request.getObraId()))throw new BadRequestException("No puede cambiar la obra de un gasto");
        BigDecimal montoAnterior = gasto.getMonto();

        gasto.setProveedor(request.getProveedor());
        gasto.setConcepto(request.getConcepto());
        gasto.setFechaComprobante(request.getFechaComprobante());
        if (request.getPdfFacturaUrl() != null) {
            gasto.setPdfFacturaUrl(request.getPdfFacturaUrl());
        }
        gasto.setMonto(request.getMonto());

        Gasto actualizado = gastoRepository.save(gasto);

        if (true) {
            HistorialModificacionGasto historial = HistorialModificacionGasto.builder()
                    .gastoId(gasto.getId())
                    .usuarioId(TenantContext.getUserId())
                    .montoAnterior(montoAnterior)
                    .montoNuevo(request.getMonto())
                    .motivo(request.getMotivoModificacion())
                    .build();
            historial.setTenantId(TenantContext.getTenantId());
            historialRepository.save(historial);
        }

        return GastoMapper.toResponse(actualizado);
    }

    @Override
    @Transactional
    public GastoResponse validar(Long id) {
        Gasto gasto = buscarOFallar(id);
        access.writable(gasto.getObraId());
        if (gasto.getEstadoValidacion() != EstadoValidacionGasto.PENDIENTE) {
            throw new BadRequestException("Solo se pueden validar gastos en estado PENDIENTE");
        }
        if(TenantContext.getUserId().equals(gasto.getCargadoPor()))throw new BadRequestException("Otro usuario autorizado debe validar el gasto que usted registró");
        gasto.setEstadoValidacion(EstadoValidacionGasto.CONFIRMADO);
        gasto.setValidadoPor(TenantContext.getUserId());
        return GastoMapper.toResponse(gastoRepository.save(gasto));
    }

    @Override
    @Transactional
    public GastoResponse rechazar(Long id, RechazoGastoRequest request) {
        Gasto gasto = buscarOFallar(id);
        access.writable(gasto.getObraId());
        if (gasto.getEstadoValidacion() != EstadoValidacionGasto.PENDIENTE) {
            throw new BadRequestException("Solo se pueden rechazar gastos en estado PENDIENTE");
        }
        if(request.getMotivo()==null || request.getMotivo().isBlank())throw new BadRequestException("Indique el motivo del rechazo");
        gasto.setMotivoRechazo(request.getMotivo());
        gasto.setEstadoValidacion(EstadoValidacionGasto.RECHAZADO);
        correo.rechazo(gasto);
        gasto.setValidadoPor(TenantContext.getUserId());
        return GastoMapper.toResponse(gastoRepository.save(gasto));
    }

    @Override
    public List<HistorialModificacionGastoResponse> historial(Long id) {
        buscarOFallar(id);
        return historialRepository.findAllByGastoIdAndTenantIdOrderByCreatedAtDesc(id, TenantContext.getTenantId())
                .stream()
                .map(GastoMapper::toHistorialResponse)
                .toList();
    }

    private Gasto buscarOFallar(Long id) {
        var found = gastoRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Gasto no encontrado con id: " + id));
        access.check(found.getObraId());
        return found;
    }
}
