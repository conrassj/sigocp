package com.sigocp.service;

import com.sigocp.dto.request.GastoRequest;
import com.sigocp.dto.request.RechazoGastoRequest;
import com.sigocp.dto.response.GastoResponse;
import com.sigocp.dto.response.HistorialModificacionGastoResponse;

import java.util.List;

public interface GastoService {
    GastoResponse crear(GastoRequest request);
    List<GastoResponse> listar();
    GastoResponse obtenerPorId(Long id);
    GastoResponse actualizar(Long id, GastoRequest request);
    GastoResponse validar(Long id);
    GastoResponse rechazar(Long id, RechazoGastoRequest request);
    List<HistorialModificacionGastoResponse> historial(Long id);
}
