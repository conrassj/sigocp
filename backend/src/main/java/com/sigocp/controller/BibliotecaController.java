package com.sigocp.controller;
import com.sigocp.repository.*;
import com.sigocp.entity.Documento;
import com.sigocp.security.TenantContext;
import com.sigocp.service.ObraAccess;
import com.sigocp.mapper.DocumentoMapper;
import com.sigocp.dto.response.DocumentoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.*;
import java.util.*;
import java.io.*;
import java.nio.file.*;
import java.util.zip.*;
@RestController @RequiredArgsConstructor @RequestMapping("/api/documentos")
@PreAuthorize("hasAnyRole('ADMIN_TENANT','DUENO_OBRA','JEFE_OBRA')")
public class BibliotecaController {
 private final DocumentoRepository documentos; private final GastoRepository gastos; private final ObraAccess access;
 private List<Documento> visibles(){return documentos.findAllByTenantId(TenantContext.getTenantId()).stream().filter(d->d.getGastoId()!=null&&gastos.findByIdAndTenantId(d.getGastoId(),TenantContext.getTenantId()).map(g->access.visible(g.getObraId())).orElse(false)).sorted(Comparator.comparing(Documento::getFechaCarga).reversed()).toList();}
 @GetMapping public List<DocumentoResponse> listar(){return visibles().stream().map(DocumentoMapper::toResponse).toList();}
 @PostMapping("/exportar-zip") public ResponseEntity<byte[]> zip(@RequestBody List<Long> ids)throws IOException{
  var output=new ByteArrayOutputStream();try(var zip=new ZipOutputStream(output)){
   long total=0;for(var d:visibles()){if(!ids.contains(d.getId()))continue;var path=Path.of(d.getUrl());total+=Files.size(path);if(total>100*1024*1024)throw new com.sigocp.exception.BadRequestException("Seleccione menos facturas (máximo 100 MB)");
    zip.putNextEntry(new ZipEntry(d.getFechaCarga().toLocalDate().toString().substring(0,7)+"/factura-"+d.getId()+".pdf"));Files.copy(path,zip);zip.closeEntry();}}
  return ResponseEntity.ok().contentType(MediaType.parseMediaType("application/zip")).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=facturas.zip").body(output.toByteArray());
 }
}
