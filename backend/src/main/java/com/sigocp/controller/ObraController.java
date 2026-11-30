package com.sigocp.controller;

import com.sigocp.dto.request.CambioEstadoObraRequest;
import com.sigocp.dto.request.ObraRequest;
import com.sigocp.dto.response.ObraResponse;
import com.sigocp.service.ObraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 3 - Gestion de Obras.
 */
@Tag(name = "Obras", description = "Gestion de obras de construccion")
@RestController
@RequestMapping("/api/obras")
@RequiredArgsConstructor
public class ObraController {

    private final ObraService obraService;

    @Operation(summary = "Crear obra", description = "Registra una nueva obra para el tenant autenticado.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @PostMapping
    public ResponseEntity<ObraResponse> crear(@Valid @RequestBody ObraRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(obraService.crear(request));
    }

    @Operation(summary = "Listar obras", description = "Lista todas las obras del tenant autenticado.")
    @GetMapping
    public ResponseEntity<List<ObraResponse>> listar() {
        return ResponseEntity.ok(obraService.listar());
    }

    @Operation(summary = "Consultar obra", description = "Obtiene el detalle de una obra por id.")
    @GetMapping("/{id}")
    public ResponseEntity<ObraResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(obraService.obtenerPorId(id));
    }

    @Operation(summary = "Actualizar obra", description = "Actualiza los datos generales de una obra.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA')")
    @PutMapping("/{id}")
    public ResponseEntity<ObraResponse> actualizar(@PathVariable Long id, @Valid @RequestBody ObraRequest request) {
        return ResponseEntity.ok(obraService.actualizar(id, request));
    }

    @Operation(summary = "Cambiar estado de obra", description = "Cambia el estado de una obra (INICIADA, PAUSADA, FINALIZADA).")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA')")
    @PatchMapping("/{id}/estado")
    public ResponseEntity<ObraResponse> cambiarEstado(@PathVariable Long id, @Valid @RequestBody CambioEstadoObraRequest request) {
        return ResponseEntity.ok(obraService.cambiarEstado(id, request));
    }

    @Operation(summary = "Eliminar obra", description = "Elimina una obra del tenant autenticado.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        obraService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
