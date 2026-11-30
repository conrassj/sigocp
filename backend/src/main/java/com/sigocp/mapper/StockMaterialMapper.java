package com.sigocp.mapper;

import com.sigocp.dto.response.StockMaterialResponse;
import com.sigocp.entity.StockMaterial;

public class StockMaterialMapper {

    private StockMaterialMapper() {
    }

    public static StockMaterialResponse toResponse(StockMaterial stock, String nombreMaterial) {
        boolean alerta = stock.getCantidadActual() != null && stock.getCantidadMinima() != null
                && stock.getCantidadActual().compareTo(stock.getCantidadMinima()) <= 0;
        return StockMaterialResponse.builder()
                .id(stock.getId())
                .tenantId(stock.getTenantId())
                .obraId(stock.getObraId())
                .materialId(stock.getMaterialId())
                .nombreMaterial(nombreMaterial)
                .cantidadActual(stock.getCantidadActual())
                .cantidadMinima(stock.getCantidadMinima())
                .alertaStockBajo(alerta)
                .build();
    }
}
