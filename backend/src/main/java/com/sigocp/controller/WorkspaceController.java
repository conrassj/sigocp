package com.sigocp.controller;

import com.sigocp.dto.request.TenantRequest;
import com.sigocp.dto.response.JwtResponse;
import com.sigocp.entity.Usuario;
import com.sigocp.enums.RolUsuario;
import com.sigocp.repository.*;
import com.sigocp.security.TenantContext;
import com.sigocp.service.TenantService;
import com.sigocp.service.impl.AuthServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

@RestController
@RequestMapping("/api/workspaces")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN_TENANT')")
public class WorkspaceController {
    private final UsuarioRepository users;
    private final TenantRepository tenants;
    private final TenantService tenantService;
    private final AuthServiceImpl auth;

    private Usuario current() {
        var u = users.findByIdAndTenantId(TenantContext.getUserId(), TenantContext.getTenantId()).orElseThrow(() -> new AccessDeniedException("Cuenta no autorizada"));
        check(u);
        var root = users.findById(rootId(u)).orElseThrow(() -> new AccessDeniedException("Cuenta no autorizada"));
        check(root);
        return u;
    }
    private void check(Usuario u) {
        if (!Boolean.TRUE.equals(u.getActivo()) || u.getRol() != RolUsuario.ADMIN_TENANT) throw new AccessDeniedException("Cuenta administradora inactiva o no autorizada");
    }
    private Long rootId(Usuario u) { return u.getCuentaPrincipalId() == null ? u.getId() : u.getCuentaPrincipalId(); }
    public record Workspace(Long id, String nombreEmpresa, String rol) {}

    @GetMapping
    @Transactional(readOnly = true)
    public List<Workspace> list() {
        var root = rootId(current());
        return users.findByCuentaPrincipalIdOrId(root, root).stream()
            .filter(u -> Boolean.TRUE.equals(u.getActivo()) && u.getRol() == RolUsuario.ADMIN_TENANT)
            .flatMap(u -> tenants.findById(u.getTenantId()).stream().map(t -> new Workspace(t.getId(), t.getNombreEmpresa(), u.getRol().name())))
            .toList();
    }
    @PostMapping
    @Transactional
    public JwtResponse create(@Valid @RequestBody TenantRequest request) {
        var source = current();
        var tenant = tenantService.crear(request);
        var account = Usuario.builder().nombre(source.getNombre()).email(source.getEmail())
            .passwordHash(source.getPasswordHash()).telefono(source.getTelefono()).dobleFactor(source.getDobleFactor())
            .cuentaPrincipalId(rootId(source)).rol(RolUsuario.ADMIN_TENANT).activo(true).build();
        account.setTenantId(tenant.getId());
        return auth.generarTokens(users.save(account));
    }
    @PostMapping("/{tenantId}/switch")
    @Transactional
    public JwtResponse change(@PathVariable Long tenantId) {
        var root = rootId(current());
        var target = users.findByCuentaPrincipalIdOrId(root, root).stream()
            .filter(u -> tenantId.equals(u.getTenantId())).findFirst()
            .orElseThrow(() -> new AccessDeniedException("No administra esta constructora"));
        check(target);
        return auth.generarTokens(target);
    }
}
