package com.sigocp.service;

import com.sigocp.dto.request.MaterialRequest;
import com.sigocp.dto.response.MaterialResponse;

import java.util.List;

public interface MaterialService {
    MaterialResponse crear(MaterialRequest request);
    List<MaterialResponse> listar();
    MaterialResponse actualizar(Long id, MaterialRequest request);
}
