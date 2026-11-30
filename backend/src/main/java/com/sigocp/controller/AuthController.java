package com.sigocp.controller;

import com.sigocp.dto.request.LoginRequest;
import com.sigocp.dto.request.RefreshTokenRequest;
import com.sigocp.dto.request.RegisterRequest;
import com.sigocp.dto.response.JwtResponse;
import com.sigocp.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MODULO 2 - Autenticacion. Endpoints publicos que emiten JWT de acceso
 * y refresh token.
 */
@Tag(name = "Autenticacion", description = "Registro, login y renovacion de tokens JWT")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Registrar usuario", description = "Crea un usuario dentro de un tenant existente y devuelve un JWT.")
    @PostMapping("/register")
    public ResponseEntity<JwtResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @Operation(summary = "Iniciar sesion", description = "Autentica un usuario dentro de su tenant y devuelve un JWT.")
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @Operation(summary = "Renovar token", description = "Genera un nuevo access token a partir de un refresh token valido.")
    @PostMapping("/refresh")
    public ResponseEntity<JwtResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refresh(request));
    }
}
