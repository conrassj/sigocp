package com.sigocp.service;

import com.sigocp.dto.request.ActividadObraRequest;
import com.sigocp.dto.response.ActividadObraResponse;

import java.util.List;

public interface ActividadObraService {
    ActividadObraResponse crear(ActividadObraRequest request);
    List<ActividadObraResponse> listar();
    ActividadObraResponse obtenerPorId(Long id);
    ActividadObraResponse actualizar(Long id, ActividadObraRequest request);
    void eliminar(Long id);
}
