package com.sigocp.controller;

import com.sigocp.dto.response.DocumentoResponse;
import com.sigocp.service.DocumentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * MODULO 11 - Documentos PDF (facturas / documentacion).
 * Preparado para integracion futura con AWS S3
 * (ver DocumentoServiceImpl.guardarArchivoLocal).
 */
@Tag(name = "Documentos", description = "Carga y consulta de documentos (facturas, PDFs, etc.)")
@RestController
@RequestMapping("/api/documentos")
@RequiredArgsConstructor
public class DocumentoController {

    private final DocumentoService documentoService;

    @Operation(summary = "Subir documento",
            description = "Sube un archivo (factura/documentacion), opcionalmente asociado a un gasto.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentoResponse> upload(
            @RequestParam(value = "gastoId", required = false) Long gastoId,
            @RequestParam("archivo") MultipartFile archivo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentoService.subir(gastoId, archivo));
    }

    @Operation(summary = "Consultar documento", description = "Obtiene el detalle/URL de un documento por id.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
    @GetMapping("/{id}")
    public ResponseEntity<DocumentoResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(documentoService.obtenerPorId(id));
    }
}
