package com.sigocp.controller;
import com.sigocp.repository.CorreoPendienteRepository;
import com.sigocp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
@RestController @RequiredArgsConstructor @RequestMapping("/api/correos")
@org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN_TENANT')")
public class CorreoController {
 private final CorreoPendienteRepository correos;
 @GetMapping public Object listar(){return correos.findAllByTenantIdOrderByCreatedAtDesc(TenantContext.getTenantId());}
 @PostMapping("/{id}/reintentar") public void reintentar(@PathVariable Long id){var c=correos.findById(id).filter(x->TenantContext.getTenantId().equals(x.getTenantId())).orElseThrow(()->new com.sigocp.exception.ResourceNotFoundException("Correo inexistente"));if(!c.isEnviado()){c.setIntentos(0);c.setUltimoError(null);correos.save(c);}}
}
