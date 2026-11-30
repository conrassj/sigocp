package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockMaterialResponse {
    private Long id;
    private Long tenantId;
    private Long obraId;
    private Long materialId;
    private String nombreMaterial;
    private BigDecimal cantidadActual;
    private BigDecimal cantidadMinima;
    private boolean alertaStockBajo;
}
