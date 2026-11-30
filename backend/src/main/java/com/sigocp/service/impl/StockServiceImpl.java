package com.sigocp.service.impl;

import com.sigocp.enums.TipoMovimientoStock;

import com.sigocp.dto.request.StockMovimientoRequest;
import com.sigocp.dto.response.StockMaterialResponse;
import com.sigocp.entity.Material;
import com.sigocp.entity.MovimientoStock;
import com.sigocp.entity.StockMaterial;
import com.sigocp.exception.BadRequestException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.StockMaterialMapper;
import com.sigocp.repository.MaterialRepository;
import com.sigocp.repository.MovimientoStockRepository;
import com.sigocp.repository.ObraRepository;
import com.sigocp.repository.StockMaterialRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.StockService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class StockServiceImpl implements StockService {
    private final com.sigocp.service.ObraAccess access;
    private final com.sigocp.service.CorreoService correo;


    private final StockMaterialRepository stockMaterialRepository;
    private final MaterialRepository materialRepository;
    private final ObraRepository obraRepository;
    private final MovimientoStockRepository movimientoStockRepository;

    @Override
    public List<StockMaterialResponse> listar() {
        Long tenantId = TenantContext.getTenantId();
        return stockMaterialRepository.findAllByTenantId(tenantId).stream().filter(s -> access.visible(s.getObraId()))
                .map(stock -> {
                    String nombreMaterial = materialRepository.findByIdAndTenantId(stock.getMaterialId(), tenantId)
                            .map(Material::getNombre)
                            .orElse("Material eliminado");
                    return StockMaterialMapper.toResponse(stock, nombreMaterial);
                })
                .toList();
    }

    @Override
    @Transactional
    public StockMaterialResponse registrarMovimiento(StockMovimientoRequest request) {
        access.writable(request.getObraId());
        if("OPERARIO".equals(TenantContext.getRole()) && request.getTipo()!=TipoMovimientoStock.SALIDA)throw new BadRequestException("El empleado solo puede registrar consumos");
        Long tenantId = TenantContext.getTenantId();

        obraRepository.findByIdAndTenantId(request.getObraId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Obra no encontrada con id: " + request.getObraId()));

        Material material = materialRepository.findByIdAndTenantId(request.getMaterialId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Material no encontrado con id: " + request.getMaterialId()));

        StockMaterial stock = stockMaterialRepository
                .findByObraIdAndMaterialIdAndTenantId(request.getObraId(), request.getMaterialId(), tenantId)
                .orElseGet(() -> {
                    StockMaterial nuevo = StockMaterial.builder()
                            .obraId(request.getObraId())
                            .materialId(request.getMaterialId())
                            .cantidadActual(BigDecimal.ZERO)
                            .cantidadMinima(request.getCantidadMinima() != null ? request.getCantidadMinima() : BigDecimal.ZERO)
                            .build();
                    nuevo.setTenantId(tenantId);
                    return nuevo;
                });

        if (request.getCantidadMinima() != null) {
            stock.setCantidadMinima(request.getCantidadMinima());
        }

        switch (request.getTipo()) {
            case ENTRADA -> stock.setCantidadActual(stock.getCantidadActual().add(request.getCantidad()));
            case SALIDA -> {
                if (stock.getCantidadActual().compareTo(request.getCantidad()) < 0) {
                    throw new BadRequestException("Stock insuficiente para realizar la salida");
                }
                stock.setCantidadActual(stock.getCantidadActual().subtract(request.getCantidad()));
            }
            default -> throw new BadRequestException("Tipo de movimiento no soportado");
        }

        correo.stock(stock);
        StockMaterial guardado = stockMaterialRepository.save(stock);

        MovimientoStock movimiento = MovimientoStock.builder()
                .obraId(request.getObraId())
                .materialId(request.getMaterialId())
                .tipo(request.getTipo())
                .cantidad(request.getCantidad())
                .registradoPor(TenantContext.getUserId())
                .observacion(request.getObservacion())
                .build();
        movimiento.setTenantId(tenantId);
        movimientoStockRepository.save(movimiento);

        if (guardado.getCantidadActual().compareTo(guardado.getCantidadMinima()) <= 0) {
            log.warn("ALERTA DE STOCK BAJO: obra={} material={} cantidadActual={} cantidadMinima={}",
                    guardado.getObraId(), guardado.getMaterialId(), guardado.getCantidadActual(), guardado.getCantidadMinima());
        }

        return StockMaterialMapper.toResponse(guardado, material.getNombre());
    }
}
