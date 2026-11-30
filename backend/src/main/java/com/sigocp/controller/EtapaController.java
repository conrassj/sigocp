package com.sigocp.controller;
import com.sigocp.entity.Etapa;import com.sigocp.repository.*;import com.sigocp.service.ObraAccess;import com.sigocp.security.TenantContext;
import lombok.RequiredArgsConstructor;import org.springframework.web.bind.annotation.*;import org.springframework.security.access.prepost.PreAuthorize;import java.util.*;
@RestController @RequestMapping("/api/etapas") @RequiredArgsConstructor public class EtapaController {
 private final EtapaRepository repo;private final ObraAccess access;
 @GetMapping public List<Etapa> list(){return repo.findAllByTenantId(TenantContext.getTenantId()).stream().filter(e->access.visible(e.getObraId())).toList();}
 @PostMapping @PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')") public Etapa create(@RequestBody Etapa e){access.writable(e.getObraId());validate(e);e.setId(null);e.setTenantId(TenantContext.getTenantId());return repo.save(e);}
 @PutMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')") public Etapa update(@PathVariable Long id,@RequestBody Etapa e){var old=repo.findByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow();access.writable(old.getObraId());validate(e);old.setNombre(e.getNombre());old.setDescripcion(e.getDescripcion());old.setEstado(e.getEstado());old.setFecha(e.getFecha());old.setResponsableId(e.getResponsableId());return repo.save(old);}
 @DeleteMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')") public void delete(@PathVariable Long id){var e=repo.findByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow();access.writable(e.getObraId());repo.delete(e);}
 private void validate(Etapa e){if(e.getNombre()==null||e.getNombre().isBlank()||!List.of("PENDIENTE","EN_CURSO","COMPLETADA").contains(e.getEstado()))throw new com.sigocp.exception.BadRequestException("Nombre y estado de etapa obligatorios");}
}