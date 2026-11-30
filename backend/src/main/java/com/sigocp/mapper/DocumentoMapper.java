package com.sigocp.mapper;

import com.sigocp.dto.response.DocumentoResponse;
import com.sigocp.entity.Documento;

public class DocumentoMapper {

    private DocumentoMapper() {
    }

    public static DocumentoResponse toResponse(Documento documento) {
        return DocumentoResponse.builder()
                .id(documento.getId())
                .tenantId(documento.getTenantId())
                .gastoId(documento.getGastoId())
                .nombreArchivo(documento.getNombreArchivo())
                .url("/api/documentos/"+documento.getId()+"/archivo")
                .fechaCarga(documento.getFechaCarga())
                .build();
    }
}
