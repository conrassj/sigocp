package com.sigocp.service;

import com.sigocp.dto.request.ParteDiarioRequest;
import com.sigocp.dto.response.ParteDiarioResponse;

import java.util.List;

public interface ParteDiarioService {
    ParteDiarioResponse crear(ParteDiarioRequest request);
    List<ParteDiarioResponse> listar();
    ParteDiarioResponse obtenerPorId(Long id);
}
