package com.sigocp.service;

import com.sigocp.dto.request.LoginRequest;
import com.sigocp.entity.Usuario;
import com.sigocp.enums.RolUsuario;
import com.sigocp.enums.TipoEventoSeguridad;
import com.sigocp.exception.UnauthorizedException;
import com.sigocp.repository.RefreshTokenRepository;
import com.sigocp.repository.TenantRepository;
import com.sigocp.repository.UsuarioRepository;
import com.sigocp.security.JwtTokenProvider;
import com.sigocp.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * El login debe dejar constancia en el registro de seguridad de cada
 * ingreso correcto y de cada ingreso rechazado, con su motivo.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceImplLogSeguridadTest {

    @Mock private UsuarioRepository usuarioRepository;
    @Mock private SmsVerification sms;
    @Mock private TenantRepository tenantRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider jwtTokenProvider;
    @Mock private LogSeguridadService logSeguridad;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void login_conUsuarioInexistente_registraLoginFallido() {
        when(usuarioRepository.findByEmailAndTenantId("nadie@demo.com", 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request("nadie@demo.com", "x")))
                .isInstanceOf(UnauthorizedException.class);

        verify(logSeguridad).registrar(TipoEventoSeguridad.LOGIN_FALLIDO, 1L, null,
                "nadie@demo.com", "Usuario inexistente en la empresa");
    }

    @Test
    void login_conContrasenaIncorrecta_registraLoginFallido() {
        Usuario usuario = usuario();
        when(usuarioRepository.findByEmailAndTenantId("ana@demo.com", 1L)).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("mala", "hash")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(request("ana@demo.com", "mala")))
                .isInstanceOf(UnauthorizedException.class);

        verify(logSeguridad).registrar(TipoEventoSeguridad.LOGIN_FALLIDO, 1L, 7L,
                "ana@demo.com", "Contrasena incorrecta");
    }

    @Test
    void login_correcto_registraLoginExitoso() {
        Usuario usuario = usuario();
        when(usuarioRepository.findByEmailAndTenantId("ana@demo.com", 1L)).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("buena", "hash")).thenReturn(true);
        when(jwtTokenProvider.generateAccessToken(7L, 1L, "JEFE_OBRA", "ana@demo.com")).thenReturn("access");
        when(jwtTokenProvider.generateRefreshToken(7L, 1L)).thenReturn("refresh");

        authService.login(request("ana@demo.com", "buena"));

        verify(logSeguridad).registrar(eq(TipoEventoSeguridad.LOGIN_EXITOSO), eq(1L), eq(7L),
                eq("ana@demo.com"), anyString());
    }

    private static LoginRequest request(String email, String password) {
        LoginRequest request = new LoginRequest();
        request.setTenantId(1L);
        request.setEmail(email);
        request.setPassword(password);
        return request;
    }

    private static Usuario usuario() {
        Usuario usuario = Usuario.builder()
                .nombre("Ana")
                .email("ana@demo.com")
                .passwordHash("hash")
                .rol(RolUsuario.JEFE_OBRA)
                .build();
        usuario.setId(7L);
        usuario.setTenantId(1L);
        return usuario;
    }
}
