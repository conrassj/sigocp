package com.sigocp.service;

import com.sigocp.dto.request.StockMovimientoRequest;
import com.sigocp.dto.response.StockMaterialResponse;

import java.util.List;

public interface StockService {
    List<StockMaterialResponse> listar();
    StockMaterialResponse registrarMovimiento(StockMovimientoRequest request);
}
