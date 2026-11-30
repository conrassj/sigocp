package com.sigocp.service;

import com.sigocp.dto.request.CambioEstadoObraRequest;
import com.sigocp.dto.request.ObraRequest;
import com.sigocp.dto.response.ObraResponse;

import java.util.List;

public interface ObraService {
    ObraResponse crear(ObraRequest request);
    List<ObraResponse> listar();
    ObraResponse obtenerPorId(Long id);
    ObraResponse actualizar(Long id, ObraRequest request);
    ObraResponse cambiarEstado(Long id, CambioEstadoObraRequest request);
    void eliminar(Long id);
}
