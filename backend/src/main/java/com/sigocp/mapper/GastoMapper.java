package com.sigocp.mapper;

import com.sigocp.dto.response.GastoResponse;
import com.sigocp.dto.response.HistorialModificacionGastoResponse;
import com.sigocp.entity.Gasto;
import com.sigocp.entity.HistorialModificacionGasto;

public class GastoMapper {

    private GastoMapper() {
    }

    public static GastoResponse toResponse(Gasto gasto) {
        return GastoResponse.builder()
                .id(gasto.getId())
                .tenantId(gasto.getTenantId())
                .obraId(gasto.getObraId())
                .proveedor(gasto.getProveedor())
                .concepto(gasto.getConcepto())
                .monto(gasto.getMonto())
                .fechaComprobante(gasto.getFechaComprobante())
                .estadoValidacion(gasto.getEstadoValidacion())
                .pdfFacturaUrl(gasto.getPdfFacturaUrl())
                .cargadoPor(gasto.getCargadoPor())
                .validadoPor(gasto.getValidadoPor())
                .motivoRechazo(gasto.getMotivoRechazo())
                .build();
    }

    public static HistorialModificacionGastoResponse toHistorialResponse(HistorialModificacionGasto historial) {
        return HistorialModificacionGastoResponse.builder()
                .id(historial.getId())
                .gastoId(historial.getGastoId())
                .usuarioId(historial.getUsuarioId())
                .montoAnterior(historial.getMontoAnterior())
                .montoNuevo(historial.getMontoNuevo())
                .motivo(historial.getMotivo())
                .fecha(historial.getCreatedAt())
                .build();
    }
}
