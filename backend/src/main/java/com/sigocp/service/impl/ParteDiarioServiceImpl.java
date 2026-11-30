package com.sigocp.service.impl;

import com.sigocp.dto.request.ParteDiarioMaterialItem;
import com.sigocp.dto.request.ParteDiarioRequest;
import com.sigocp.dto.response.ParteDiarioResponse;
import com.sigocp.entity.Material;
import com.sigocp.entity.MovimientoStock;
import com.sigocp.entity.ParteDiario;
import com.sigocp.entity.ParteDiarioMaterial;
import com.sigocp.entity.StockMaterial;
import com.sigocp.enums.TipoMovimientoStock;
import com.sigocp.exception.BadRequestException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.ParteDiarioMapper;
import com.sigocp.repository.MaterialRepository;
import com.sigocp.repository.MovimientoStockRepository;
import com.sigocp.repository.ObraRepository;
import com.sigocp.repository.ParteDiarioMaterialRepository;
import com.sigocp.repository.ParteDiarioRepository;
import com.sigocp.repository.StockMaterialRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.ParteDiarioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ParteDiarioServiceImpl implements ParteDiarioService {
    private final com.sigocp.service.ObraAccess access;
    private final com.sigocp.service.CorreoService correo;


    private final com.sigocp.repository.PersonalCampoRepository personalRepository;
    private final ParteDiarioRepository parteDiarioRepository;
    private final ParteDiarioMaterialRepository parteDiarioMaterialRepository;
    private final ObraRepository obraRepository;
    private final MaterialRepository materialRepository;
    private final StockMaterialRepository stockMaterialRepository;
    private final MovimientoStockRepository movimientoStockRepository;

    @Override
    @Transactional
    public ParteDiarioResponse crear(ParteDiarioRequest request) {
        Long tenantId = TenantContext.getTenantId();
        access.writable(request.getObraId());

        obraRepository.findByIdAndTenantId(request.getObraId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Obra no encontrada con id: " + request.getObraId()));

        ParteDiario parte = ParteDiario.builder()
                .obraId(request.getObraId())
                .fecha(request.getFecha())
                .horasTrabajadas(request.getHorasTrabajadas())
                .tareasRealizadas(request.getTareasRealizadas())
                .materialConsumido(resumenMaterial(request.getMaterialesConsumidos()))
                .creadoPor(TenantContext.getUserId())
                .build();
        if(request.getPersonalId()==null)throw new BadRequestException("Seleccione un empleado");
        var empleado=personalRepository.findByIdAndTenantId(request.getPersonalId(),tenantId).orElseThrow(()->new BadRequestException("Empleado inexistente"));
        if(!request.getObraId().equals(empleado.getObraId()))throw new BadRequestException("El empleado no esta asignado a esta obra");
        if(request.getHorasTrabajadas().compareTo(BigDecimal.valueOf(24))>0)throw new BadRequestException("Maximo 24 horas por jornada");
        if(parteDiarioRepository.findAllByTenantId(tenantId).stream().anyMatch(p->request.getPersonalId().equals(p.getPersonalId())&&request.getFecha().equals(p.getFecha())))throw new BadRequestException("Ya existe un parte para este empleado y fecha");
        if("OPERARIO".equals(TenantContext.getRole())&&!TenantContext.getUserId().equals(empleado.getUsuarioId()))throw new org.springframework.security.access.AccessDeniedException("Solo puede cargar su propio parte diario");
        parte.setPersonalId(empleado.getId());
        parte.setCostoManoObra(request.getHorasTrabajadas().multiply(empleado.getValorHora()==null?BigDecimal.ZERO:empleado.getValorHora()));
        parte.setTenantId(tenantId);
        parte = parteDiarioRepository.save(parte);

        List<ParteDiarioResponse.MaterialConsumidoDetalle> detalle = new ArrayList<>();

        if (request.getMaterialesConsumidos() != null) {
            for (ParteDiarioMaterialItem item : request.getMaterialesConsumidos()) {
                Material material = materialRepository.findByIdAndTenantId(item.getMaterialId(), tenantId)
                        .orElseThrow(() -> new ResourceNotFoundException("Material no encontrado con id: " + item.getMaterialId()));

                ParteDiarioMaterial consumo = ParteDiarioMaterial.builder()
                        .parteDiarioId(parte.getId())
                        .materialId(item.getMaterialId())
                        .cantidad(item.getCantidad())
                        .build();
                consumo.setTenantId(tenantId);
                parteDiarioMaterialRepository.save(consumo);

                descontarStock(tenantId, request.getObraId(), item.getMaterialId(), item.getCantidad());

                detalle.add(ParteDiarioResponse.MaterialConsumidoDetalle.builder()
                        .materialId(item.getMaterialId())
                        .nombreMaterial(material.getNombre())
                        .cantidad(item.getCantidad())
                        .build());
            }
        }

        return ParteDiarioMapper.toResponse(parte, detalle);
    }

    @Override
    public List<ParteDiarioResponse> listar() {
        return parteDiarioRepository.findAllByTenantId(TenantContext.getTenantId()).stream()
                .filter(o -> access.visible(o.getObraId()))
                .filter(o -> !"OPERARIO".equals(TenantContext.getRole()) || personalRepository.findByIdAndTenantId(o.getPersonalId(),TenantContext.getTenantId()).map(p->TenantContext.getUserId().equals(p.getUsuarioId())).orElse(false))
                .map(ParteDiarioMapper::toResponse)
                .toList();
    }

    @Override
    public ParteDiarioResponse obtenerPorId(Long id) {
        Long tenantId = TenantContext.getTenantId();
        ParteDiario parte = parteDiarioRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Parte diario no encontrado con id: " + id));

        access.check(parte.getObraId());
        if("OPERARIO".equals(TenantContext.getRole())&&!personalRepository.findByIdAndTenantId(parte.getPersonalId(),tenantId).map(p->TenantContext.getUserId().equals(p.getUsuarioId())).orElse(false))throw new org.springframework.security.access.AccessDeniedException("Parte de otro empleado");
        List<ParteDiarioResponse.MaterialConsumidoDetalle> detalle = parteDiarioMaterialRepository
                .findAllByParteDiarioIdAndTenantId(id, tenantId).stream()
                .map(item -> {
                    String nombre = materialRepository.findByIdAndTenantId(item.getMaterialId(), tenantId)
                            .map(Material::getNombre)
                            .orElse("Material eliminado");
                    return ParteDiarioResponse.MaterialConsumidoDetalle.builder()
                            .materialId(item.getMaterialId())
                            .nombreMaterial(nombre)
                            .cantidad(item.getCantidad())
                            .build();
                })
                .toList();

        return ParteDiarioMapper.toResponse(parte, detalle);
    }

    /**
     * Descuenta automaticamente el material consumido del stock de la
     * obra y registra el movimiento correspondiente (Modulo 8, requisito
     * "Debe descontar automaticamente materiales del stock").
     */
    private void descontarStock(Long tenantId, Long obraId, Long materialId, BigDecimal cantidad) {
        StockMaterial stock = stockMaterialRepository.findByObraIdAndMaterialIdAndTenantId(obraId, materialId, tenantId)
                .orElseGet(() -> { var nuevo=StockMaterial.builder().obraId(obraId).materialId(materialId).build();nuevo.setTenantId(tenantId);return nuevo; });

        stock.setCantidadActual(stock.getCantidadActual().subtract(cantidad));
        correo.stock(stock);
        stockMaterialRepository.save(stock);

        MovimientoStock movimiento = MovimientoStock.builder()
                .obraId(obraId)
                .materialId(materialId)
                .tipo(TipoMovimientoStock.SALIDA)
                .cantidad(cantidad)
                .registradoPor(TenantContext.getUserId())
                .observacion("Descuento automatico por parte diario")
                .build();
        movimiento.setTenantId(tenantId);
        movimientoStockRepository.save(movimiento);

        if (stock.getCantidadActual().compareTo(stock.getCantidadMinima()) <= 0) {
            log.warn("ALERTA DE STOCK BAJO tras parte diario: obra={} material={} cantidadActual={} cantidadMinima={}",
                    obraId, materialId, stock.getCantidadActual(), stock.getCantidadMinima());
        }
    }

    private String resumenMaterial(List<ParteDiarioMaterialItem> items) {
        if (items == null || items.isEmpty()) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        for (ParteDiarioMaterialItem item : items) {
            sb.append("materialId=").append(item.getMaterialId())
                    .append(" cantidad=").append(item.getCantidad()).append("; ");
        }
        return sb.toString();
    }
}
