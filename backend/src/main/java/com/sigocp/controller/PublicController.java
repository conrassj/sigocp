package com.sigocp.controller;
import com.sigocp.repository.ObraRepository;import lombok.RequiredArgsConstructor;import org.springframework.web.bind.annotation.*;import java.util.*;
@RestController @RequiredArgsConstructor public class PublicController {
 private final ObraRepository obras;
 @GetMapping("/api/public/obras") public List<Map<String,Object>> list(){return obras.findAll().stream().filter(o->Boolean.TRUE.equals(o.getPublica())).map(o->{Map<String,Object> m=new LinkedHashMap<>();m.put("id",o.getId());m.put("nombreProyecto",o.getNombreProyecto());m.put("ubicacion",o.getUbicacion());m.put("empresaResponsable",o.getEmpresaResponsable());m.put("fechaInicio",o.getFechaInicio());m.put("fechaFin",o.getFechaFin());m.put("avance",o.getAvance());m.put("estado",o.getEstado());m.put("avisos",o.getAvisos());return m;}).toList();}
}