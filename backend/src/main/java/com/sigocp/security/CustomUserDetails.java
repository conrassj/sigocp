package com.sigocp.security;

import com.sigocp.entity.Usuario;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Implementacion de UserDetails que envuelve la entidad Usuario y
 * expone ademas el tenantId y userId requeridos por el filtro JWT.
 */
@Getter
public class CustomUserDetails implements UserDetails {

    private final Long id;
    private final Long tenantId;
    private final String email;
    private final String passwordHash;
    private final String rol;
    private final boolean activo;

    public CustomUserDetails(Usuario usuario) {
        this.id = usuario.getId();
        this.tenantId = usuario.getTenantId();
        this.email = usuario.getEmail();
        this.passwordHash = usuario.getPasswordHash();
        this.rol = usuario.getRol().name();
        this.activo = Boolean.TRUE.equals(usuario.getActivo());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + rol));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return activo;
    }
}
