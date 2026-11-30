package com.sigocp.controller;

import com.sigocp.dto.request.UsuarioRequest;
import com.sigocp.dto.response.UsuarioResponse;
import com.sigocp.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 2 - Gestion de usuarios dentro del tenant autenticado.
 * Solo SUPER_ADMIN o ADMIN_TENANT pueden administrar usuarios.
 */
@Tag(name = "Usuarios", description = "Gestion de usuarios del tenant autenticado")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @Operation(summary = "Listar usuarios", description = "Lista los usuarios del tenant autenticado.")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_TENANT')")
    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listar() {
        return ResponseEntity.ok(usuarioService.listar());
    }

    @Operation(summary = "Crear usuario", description = "Crea un nuevo usuario dentro del tenant autenticado.")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_TENANT')")
    @PostMapping
    public ResponseEntity<UsuarioResponse> crear(@Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.crear(request));
    }

    @Operation(summary = "Actualizar usuario", description = "Actualiza los datos de un usuario del tenant autenticado.")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_TENANT')")
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> actualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.ok(usuarioService.actualizar(id, request));
    }

    @Operation(summary = "Eliminar usuario", description = "Elimina un usuario del tenant autenticado.")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_TENANT')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        usuarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
