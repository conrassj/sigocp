package com.sigocp.controller;
import java.util.*;import lombok.RequiredArgsConstructor;import org.springframework.web.bind.annotation.*;import com.sigocp.repository.UsuarioRepository;import com.sigocp.security.TenantContext;
@RestController @RequiredArgsConstructor public class DirectorioController {
 private final UsuarioRepository repo;
 @GetMapping("/api/directorio") public List<Map<String,Object>> list(){return repo.findAllByTenantId(TenantContext.getTenantId()).stream().filter(u->Boolean.TRUE.equals(u.getActivo())).map(u->Map.<String,Object>of("id",u.getId(),"nombre",u.getNombre(),"rol",u.getRol().name())).toList();}
}