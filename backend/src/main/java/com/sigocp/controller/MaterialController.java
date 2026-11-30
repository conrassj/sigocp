package com.sigocp.controller;

import com.sigocp.dto.request.MaterialRequest;
import com.sigocp.dto.response.MaterialResponse;
import com.sigocp.service.MaterialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 6 - Gestion de Materiales (catalogo).
 */
@Tag(name = "Materiales", description = "Catalogo de materiales de construccion")
@RestController
@RequestMapping("/api/materiales")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @Operation(summary = "Crear material", description = "Registra un nuevo material en el catalogo del tenant.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PostMapping
    public ResponseEntity<MaterialResponse> crear(@Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.crear(request));
    }

    @Operation(summary = "Listar materiales", description = "Lista el catalogo de materiales del tenant.")
    @GetMapping
    public ResponseEntity<List<MaterialResponse>> listar() {
        return ResponseEntity.ok(materialService.listar());
    }

    @Operation(summary = "Actualizar material", description = "Actualiza los datos de un material del catalogo.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PutMapping("/{id}")
    public ResponseEntity<MaterialResponse> actualizar(@PathVariable Long id, @Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.ok(materialService.actualizar(id, request));
    }
}
