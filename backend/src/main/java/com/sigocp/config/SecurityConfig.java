package com.sigocp.config;

import com.sigocp.enums.TipoEventoSeguridad;
import com.sigocp.security.JwtAuthenticationFilter;
import com.sigocp.security.JwtTokenProvider;
import com.sigocp.service.LogSeguridadService;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Configuracion central de seguridad: JWT stateless, BCrypt para
 * contrasenas, CORS abierto para integracion con frontend, y reglas de
 * autorizacion por endpoint. El control fino de permisos por rol se
 * complementa con @PreAuthorize en los controllers cuando corresponde.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final UserDetailsService userDetailsService;
    private final JwtTokenProvider jwtTokenProvider;
    private final LogSeguridadService logSeguridad;

    private static final String[] PUBLIC_ENDPOINTS = {
            "/", "/index.html", "/assets/**", "/fonts/**", "/favicon.ico", "/brand/**",
            "/api/auth/login", "/api/auth/refresh", "/api/public/**",
            "/api/tenants",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**",
            "/v3/api-docs.yaml"
    };

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) -> {
                            registrarNoAutenticado(req);
                            res.sendError(401);
                        })
                        .accessDeniedHandler((req, res, ex) -> {
                            if (req.getDispatcherType() != DispatcherType.ERROR) {
                                logSeguridad.registrar(TipoEventoSeguridad.ACCESO_DENEGADO, "Acceso rechazado por la configuracion de seguridad");
                            }
                            res.sendError(403);
                        }))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/auth/register").denyAll()
                        .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/tenants").permitAll()
                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Registra un pedido sin sesion valida. Un token vencido no se registra:
     * es el fin normal de una sesion y el frontend lo renueva solo.
     */
    private void registrarNoAutenticado(HttpServletRequest req) {
        // sendError reenvia internamente a /error: ese reenvio no es un pedido nuevo.
        if (req.getDispatcherType() == DispatcherType.ERROR) {
            return;
        }
        String header = req.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            logSeguridad.registrar(TipoEventoSeguridad.NO_AUTENTICADO, "Pedido sin token de acceso");
            return;
        }
        if (!jwtTokenProvider.isExpired(header.substring(7))) {
            logSeguridad.registrar(TipoEventoSeguridad.NO_AUTENTICADO, "Token de acceso invalido o de un usuario inactivo");
        }
    }
}
