package com.sigocp.controller;
import com.sigocp.repository.CierreObraRepository;
import com.sigocp.service.ObraAccess;
import com.sigocp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
@RestController @RequiredArgsConstructor @RequestMapping("/api/obras/{obraId}/cierres")
@org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
public class CierreController {
 private final CierreObraRepository cierres;private final ObraAccess access;
 @GetMapping public Object listar(@PathVariable Long obraId){access.check(obraId);return cierres.findAllByObraIdAndTenantIdOrderByCreatedAtDesc(obraId,TenantContext.getTenantId());}
 @GetMapping("/{id}") public ResponseEntity<byte[]> descargar(@PathVariable Long obraId,@PathVariable Long id){access.check(obraId);var c=cierres.findByIdAndTenantId(id,TenantContext.getTenantId()).filter(x->obraId.equals(x.getObraId())).orElseThrow(()->new com.sigocp.exception.ResourceNotFoundException("Cierre inexistente"));return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).body(c.getInforme());}
}
