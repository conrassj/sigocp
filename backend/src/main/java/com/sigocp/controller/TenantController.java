package com.sigocp.controller;

import com.sigocp.dto.request.TenantRequest;
import com.sigocp.dto.response.TenantResponse;
import com.sigocp.service.TenantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * MODULO 1 - Gestion de Tenants (empresas constructoras).
 * <p>
 * POST /api/tenants es publico (permite el alta/onboarding de una nueva
 * empresa antes de que exista cualquier usuario). Los demas endpoints
 * requieren autenticacion.
 */
@Tag(name = "Tenants", description = "Gestion de empresas constructoras (tenants) del SaaS")
@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    @Operation(summary = "Crear empresa", description = "Registra una nueva empresa (tenant) en la plataforma.")
    @PostMapping
    public ResponseEntity<TenantResponse> crear(@Valid @RequestBody TenantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tenantService.crear(request));
    }

    @Operation(summary = "Consultar empresa", description = "Obtiene los datos de una empresa por su id.")
    @GetMapping("/{id}")
    public ResponseEntity<TenantResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.obtenerPorId(id));
    }

    @Operation(summary = "Actualizar empresa", description = "Actualiza los datos de una empresa existente.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @PutMapping("/{id}")
    public ResponseEntity<TenantResponse> actualizar(@PathVariable Long id, @Valid @RequestBody TenantRequest request) {
        return ResponseEntity.ok(tenantService.actualizar(id, request));
    }

    @Operation(summary = "Eliminar empresa", description = "Elimina una empresa de la plataforma.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        tenantService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
