package com.sigocp.controller;

import com.sigocp.dto.request.GastoRequest;
import com.sigocp.dto.request.RechazoGastoRequest;
import com.sigocp.dto.response.GastoResponse;
import com.sigocp.dto.response.HistorialModificacionGastoResponse;
import com.sigocp.service.GastoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 4 - Gestion de Gastos.
 * MODULO 5 - Historial de modificaciones (expuesto en /historial).
 */
@Tag(name = "Gastos", description = "Gestion de gastos de obra y su ciclo de validacion")
@RestController
@RequestMapping("/api/gastos")
@RequiredArgsConstructor
public class GastoController {

    private final GastoService gastoService;

    @Operation(summary = "Registrar gasto", description = "Registra un nuevo gasto asociado a una obra, queda en estado PENDIENTE.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PostMapping
    public ResponseEntity<GastoResponse> crear(@Valid @RequestBody GastoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(gastoService.crear(request));
    }

    @Operation(summary = "Listar gastos", description = "Lista todos los gastos del tenant autenticado.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
    @GetMapping
    public ResponseEntity<List<GastoResponse>> listar() {
        return ResponseEntity.ok(gastoService.listar());
    }

    @Operation(summary = "Consultar gasto", description = "Obtiene el detalle de un gasto por id.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
    @GetMapping("/{id}")
    public ResponseEntity<GastoResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(gastoService.obtenerPorId(id));
    }

    @Operation(summary = "Actualizar gasto", description = "Actualiza un gasto. Si cambia el monto, se registra en el historial.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA','DUENO_OBRA')")
    @PutMapping("/{id}")
    public ResponseEntity<GastoResponse> actualizar(@PathVariable Long id, @Valid @RequestBody GastoRequest request) {
        return ResponseEntity.ok(gastoService.actualizar(id, request));
    }

    @Operation(summary = "Validar gasto", description = "Confirma un gasto en estado PENDIENTE (pasa a CONFIRMADO).")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA')")
    @PatchMapping("/{id}/validar")
    public ResponseEntity<GastoResponse> validar(@PathVariable Long id) {
        return ResponseEntity.ok(gastoService.validar(id));
    }

    @Operation(summary = "Rechazar gasto", description = "Rechaza un gasto en estado PENDIENTE (pasa a RECHAZADO).")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA')")
    @PatchMapping("/{id}/rechazar")
    public ResponseEntity<GastoResponse> rechazar(@PathVariable Long id, @RequestBody(required = false) RechazoGastoRequest request) {
        return ResponseEntity.ok(gastoService.rechazar(id, request != null ? request : new RechazoGastoRequest()));
    }

    @Operation(summary = "Historial de modificaciones", description = "Lista el historial de cambios de monto de un gasto.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
    @GetMapping("/{id}/historial")
    public ResponseEntity<List<HistorialModificacionGastoResponse>> historial(@PathVariable Long id) {
        return ResponseEntity.ok(gastoService.historial(id));
    }
}
