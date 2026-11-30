package com.sigocp.controller;

import com.sigocp.dto.request.ActividadObraRequest;
import com.sigocp.dto.response.ActividadObraResponse;
import com.sigocp.service.ActividadObraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 10 - Actividades de obra (CRUD completo).
 */
@Tag(name = "Actividades de Obra", description = "Catalogo de actividades ejecutables en una obra")
@RestController
@RequestMapping("/api/actividades")
@RequiredArgsConstructor
public class ActividadObraController {

    private final ActividadObraService actividadObraService;

    @Operation(summary = "Crear actividad", description = "Registra una nueva actividad de obra.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PostMapping
    public ResponseEntity<ActividadObraResponse> crear(@Valid @RequestBody ActividadObraRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(actividadObraService.crear(request));
    }

    @Operation(summary = "Listar actividades", description = "Lista las actividades de obra del tenant.")
    @GetMapping
    public ResponseEntity<List<ActividadObraResponse>> listar() {
        return ResponseEntity.ok(actividadObraService.listar());
    }

    @Operation(summary = "Consultar actividad", description = "Obtiene el detalle de una actividad de obra.")
    @GetMapping("/{id}")
    public ResponseEntity<ActividadObraResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(actividadObraService.obtenerPorId(id));
    }

    @Operation(summary = "Actualizar actividad", description = "Actualiza una actividad de obra existente.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PutMapping("/{id}")
    public ResponseEntity<ActividadObraResponse> actualizar(@PathVariable Long id, @Valid @RequestBody ActividadObraRequest request) {
        return ResponseEntity.ok(actividadObraService.actualizar(id, request));
    }

    @Operation(summary = "Eliminar actividad", description = "Elimina una actividad de obra.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        actividadObraService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
