package com.sigocp.controller;

import com.sigocp.dto.request.PersonalCampoRequest;
import com.sigocp.dto.response.PersonalCampoResponse;
import com.sigocp.service.PersonalCampoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * MODULO 9 - Personal de obra.
 */
@Tag(name = "Personal de Campo", description = "Gestion del personal asignado a obras")
@RestController
@RequestMapping("/api/personal")
@RequiredArgsConstructor
public class PersonalController {

    private final PersonalCampoService personalCampoService;

    @Operation(summary = "Registrar personal", description = "Registra una nueva persona de campo para el tenant.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @PostMapping
    public ResponseEntity<PersonalCampoResponse> crear(@Valid @RequestBody PersonalCampoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(personalCampoService.crear(request));
    }

    @Operation(summary = "Listar personal", description = "Lista el personal de campo del tenant.")
    @GetMapping
    public ResponseEntity<List<PersonalCampoResponse>> listar() {
        return ResponseEntity.ok(personalCampoService.listar());
    }

    @Operation(summary = "Actualizar personal", description = "Actualiza los datos de una persona de campo.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT')")
    @PutMapping("/{id}")
    public ResponseEntity<PersonalCampoResponse> actualizar(@PathVariable Long id, @Valid @RequestBody PersonalCampoRequest request) {
        return ResponseEntity.ok(personalCampoService.actualizar(id, request));
    }
}
