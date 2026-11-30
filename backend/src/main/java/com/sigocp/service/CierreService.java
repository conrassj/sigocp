package com.sigocp.service;
import com.sigocp.entity.*;
import com.sigocp.repository.*;
import com.sigocp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
import java.math.BigDecimal;
import java.io.*;
import java.util.*;
@Service @RequiredArgsConstructor
public class CierreService {
 private final CierreObraRepository cierres; private final GastoRepository gastos; private final ParteDiarioRepository partes;
 public void generar(Obra obra) {
  var tenant=TenantContext.getTenantId();
  var gs=gastos.findAllByObraIdAndTenantId(obra.getId(),tenant);
  var confirmado=gastos.sumMontoConfirmadoByObra(obra.getId(),tenant);
  var laboral=partes.findAllByTenantId(tenant).stream().filter(p->obra.getId().equals(p.getObraId())).map(p->p.getCostoManoObra()==null?BigDecimal.ZERO:p.getCostoManoObra()).reduce(BigDecimal.ZERO,BigDecimal::add);
  var lines=new ArrayList<String>();
  lines.add("SIGOCP - Cierre financiero");lines.add("Obra: "+obra.getNombreProyecto());lines.add("Fecha: "+java.time.LocalDateTime.now());lines.add("Usuario: "+TenantContext.getUserId());
  lines.add("Presupuesto ARS: "+obra.getPresupuestoInicial());lines.add("Gastos confirmados ARS: "+confirmado);lines.add("Mano de obra ARS: "+laboral);lines.add("Saldo ARS: "+obra.getPresupuestoInicial().subtract(confirmado).subtract(laboral));lines.add("Detalle de gastos al cierre:");
  gs.forEach(g->lines.add("#"+g.getId()+" "+g.getConcepto()+" | "+g.getEstadoValidacion()+" | ARS "+g.getMonto()));
  try(var pdf=new PDDocument();var bytes=new ByteArrayOutputStream()) {
   for(int start=0;start<lines.size();start+=40){var page=new PDPage();pdf.addPage(page);try(var out=new PDPageContentStream(pdf,page)){out.beginText();out.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA),11);out.setLeading(17);out.newLineAtOffset(40,750);for(String line:lines.subList(start,Math.min(start+40,lines.size()))){String clean=java.text.Normalizer.normalize(line,java.text.Normalizer.Form.NFD).replaceAll("\\p{M}","").replaceAll("[^\\x20-\\x7E]","?");out.showText(clean.length()>95?clean.substring(0,92)+"...":clean);out.newLine();}out.endText();}}
   pdf.save(bytes);var cierre=new CierreObra();cierre.setTenantId(tenant);cierre.setObraId(obra.getId());cierre.setUsuarioId(TenantContext.getUserId());cierre.setInforme(bytes.toByteArray());cierres.save(cierre);
  }catch(IOException e){throw new IllegalStateException("No se pudo generar el cierre financiero",e);}
 }
}
