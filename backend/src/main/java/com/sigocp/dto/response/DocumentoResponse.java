package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoResponse {
    private Long id;
    private Long tenantId;
    private Long gastoId;
    private String nombreArchivo;
    private String url;
    private LocalDateTime fechaCarga;
}
