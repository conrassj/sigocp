package com.sigocp.service;

import com.sigocp.dto.response.DocumentoResponse;
import org.springframework.web.multipart.MultipartFile;

public interface DocumentoService {
    DocumentoResponse subir(Long gastoId, MultipartFile archivo);
    DocumentoResponse obtenerPorId(Long id);
}
