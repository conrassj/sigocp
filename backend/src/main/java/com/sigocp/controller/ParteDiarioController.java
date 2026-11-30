package com.sigocp.controller;

import com.sigocp.dto.request.ParteDiarioRequest;
import com.sigocp.dto.response.ParteDiarioResponse;
import com.sigocp.service.ParteDiarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 8 - Partes diarios de obra.
 * Al crear un parte con materiales consumidos, descuenta
 * automaticamente el stock de la obra (ver ParteDiarioServiceImpl).
 */
@Tag(name = "Partes Diarios", description = "Registro de partes diarios de trabajo en obra")
@RestController
@RequestMapping("/api/partes-diarios")
@RequiredArgsConstructor
public class ParteDiarioController {

    private final ParteDiarioService parteDiarioService;

    @Operation(summary = "Registrar parte diario",
            description = "Registra un parte diario de obra. Si incluye materialesConsumidos, descuenta automaticamente el stock.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA','OPERARIO')")
    @PostMapping
    public ResponseEntity<ParteDiarioResponse> crear(@Valid @RequestBody ParteDiarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parteDiarioService.crear(request));
    }

    @Operation(summary = "Listar partes diarios", description = "Lista todos los partes diarios del tenant autenticado.")
    @GetMapping
    public ResponseEntity<List<ParteDiarioResponse>> listar() {
        return ResponseEntity.ok(parteDiarioService.listar());
    }

    @Operation(summary = "Consultar parte diario", description = "Obtiene el detalle de un parte diario, incluyendo materiales consumidos.")
    @GetMapping("/{id}")
    public ResponseEntity<ParteDiarioResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(parteDiarioService.obtenerPorId(id));
    }
}
