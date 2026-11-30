package com.sigocp.controller;
import com.sigocp.repository.*;import com.sigocp.security.TenantContext;import com.sigocp.service.ObraAccess;
import lombok.RequiredArgsConstructor;import org.springframework.web.bind.annotation.*;import org.springframework.http.*;import org.springframework.core.io.*;
@RestController @RequiredArgsConstructor public class ArchivoController {
 private final DocumentoRepository documentos;private final GastoRepository gastos;private final ObraAccess access;
 @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
 @GetMapping("/api/documentos/{id}/archivo") public ResponseEntity<Resource> archivo(@PathVariable Long id)throws Exception{
 var d=documentos.findByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow(()->new com.sigocp.exception.ResourceNotFoundException("Documento inexistente"));
 if(d.getGastoId()!=null)access.check(gastos.findByIdAndTenantId(d.getGastoId(),TenantContext.getTenantId()).orElseThrow().getObraId());
 return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION,"inline; filename=factura.pdf").body(new FileSystemResource(d.getUrl()));
 }
}
