package com.sigocp.service.impl;

import com.sigocp.dto.request.LoginRequest;
import com.sigocp.dto.request.RefreshTokenRequest;
import com.sigocp.dto.request.RegisterRequest;
import com.sigocp.dto.response.JwtResponse;
import com.sigocp.entity.RefreshToken;
import com.sigocp.entity.Tenant;
import com.sigocp.entity.Usuario;
import com.sigocp.exception.BadRequestException;
import com.sigocp.exception.ConflictException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.exception.UnauthorizedException;
import com.sigocp.repository.RefreshTokenRepository;
import com.sigocp.repository.TenantRepository;
import com.sigocp.repository.UsuarioRepository;
import com.sigocp.security.JwtTokenProvider;
import com.sigocp.enums.TipoEventoSeguridad;
import com.sigocp.service.AuthService;
import com.sigocp.service.LogSeguridadService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final com.sigocp.service.SmsVerification sms;
    private final TenantRepository tenantRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final LogSeguridadService logSeguridad;

    @Override
    @Transactional
    public JwtResponse register(RegisterRequest request) {
        Tenant tenant = tenantRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Empresa (tenant) no encontrada con id: " + request.getTenantId()));

        if (usuarioRepository.existsByEmailAndTenantId(request.getEmail(), tenant.getId())) {
            throw new ConflictException("Ya existe un usuario con ese email en esta empresa");
        }

        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .rol(request.getRol())
                .activo(true)
                .build();
        usuario.setTenantId(tenant.getId());
        usuario = usuarioRepository.save(usuario);

        return generarTokens(usuario);
    }

    @Override
    @Transactional
    public JwtResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailAndTenantId(request.getEmail(), request.getTenantId())
                .orElse(null);
        if (usuario == null) {
            loginFallido(request.getTenantId(), null, request.getEmail(), "Usuario inexistente en la empresa");
            throw new UnauthorizedException("Credenciales invalidas");
        }

        if (!Boolean.TRUE.equals(usuario.getActivo())) {
            loginFallido(usuario.getTenantId(), usuario.getId(), usuario.getEmail(), "Usuario inactivo");
            throw new UnauthorizedException("El usuario se encuentra inactivo");
        }

        if (!passwordEncoder.matches(request.getPassword(), usuario.getPasswordHash())) {
            loginFallido(usuario.getTenantId(), usuario.getId(), usuario.getEmail(), "Contrasena incorrecta");
            throw new UnauthorizedException("Credenciales invalidas");
        }

        if(Boolean.TRUE.equals(usuario.getDobleFactor())){
            try {
                if(request.getCodigoSms()==null||request.getCodigoSms().isBlank()){sms.enviar(usuario);return JwtResponse.builder().requiereSms(true).build();}
                sms.verificar(usuario,request.getCodigoSms());
            } catch (RuntimeException ex) {
                loginFallido(usuario.getTenantId(), usuario.getId(), usuario.getEmail(), "Doble factor: " + ex.getMessage());
                throw ex;
            }
        }
        JwtResponse respuesta = generarTokens(usuario);
        logSeguridad.registrar(TipoEventoSeguridad.LOGIN_EXITOSO, usuario.getTenantId(), usuario.getId(),
                usuario.getEmail(), "Ingreso correcto con rol " + usuario.getRol().name());
        return respuesta;
    }

    private void loginFallido(Long tenantId, Long usuarioId, String email, String motivo) {
        logSeguridad.registrar(TipoEventoSeguridad.LOGIN_FALLIDO, tenantId, usuarioId, email, motivo);
    }

    @Override
    @Transactional
    public JwtResponse refresh(RefreshTokenRequest request) {
        RefreshToken stored = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new UnauthorizedException("Refresh token invalido"));

        if (Boolean.TRUE.equals(stored.getRevocado())) {
            throw new UnauthorizedException("El refresh token ha sido revocado");
        }
        if (stored.getFechaExpiracion().isBefore(LocalDateTime.now())) {
            throw new UnauthorizedException("El refresh token ha expirado");
        }
        if (!jwtTokenProvider.validateToken(request.getRefreshToken())) {
            throw new UnauthorizedException("Refresh token invalido");
        }

        Claims claims = jwtTokenProvider.parseClaims(request.getRefreshToken());
        if (!"refresh".equals(claims.get("type"))) {
            throw new BadRequestException("El token proporcionado no es un refresh token");
        }

        Usuario usuario = usuarioRepository.findById(stored.getUsuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if(!Boolean.TRUE.equals(usuario.getActivo()))throw new UnauthorizedException("Usuario inactivo");
        stored.setRevocado(true);
        refreshTokenRepository.save(stored);

        return generarTokens(usuario);
    }

    public JwtResponse generarTokens(Usuario usuario) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                usuario.getId(), usuario.getTenantId(), usuario.getRol().name(), usuario.getEmail());
        String refreshTokenValue = jwtTokenProvider.generateRefreshToken(usuario.getId(), usuario.getTenantId());

        RefreshToken refreshToken = RefreshToken.builder()
                .usuarioId(usuario.getId())
                .token(refreshTokenValue)
                .fechaExpiracion(LocalDateTime.now().plus(
                        java.time.Duration.ofMillis(jwtTokenProvider.getRefreshExpirationMs())))
                .revocado(false)
                .build();
        refreshToken.setTenantId(usuario.getTenantId());
        refreshTokenRepository.save(refreshToken);

        return JwtResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenValue)
                .userId(usuario.getId())
                .tenantId(usuario.getTenantId())
                .rol(usuario.getRol().name())
                .email(usuario.getEmail())
                .build();
    }
}
