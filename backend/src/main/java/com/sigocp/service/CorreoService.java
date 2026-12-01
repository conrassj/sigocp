package com.sigocp.service;
import com.sigocp.entity.*;
import com.sigocp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.*;
@Service @RequiredArgsConstructor @EnableScheduling
public class CorreoService {
 private final CorreoPendienteRepository correos; private final UsuarioRepository usuarios; private final MaterialRepository materiales;
 private final ObjectProvider<JavaMailSender> sender;
 private final LogSeguridadService logSeguridad;
 @Value("${sigocp.mail.enabled:false}") private boolean enabled;
 @Value("${sigocp.mail.from:}") private String from;
 public void encolar(Long tenant,String to,String subject,String body){if(to==null||to.isBlank())return;var c=new CorreoPendiente();c.setTenantId(tenant);c.setDestinatario(to);c.setAsunto(subject);c.setCuerpo(body);correos.save(c);}
 public void rechazo(Gasto gasto){usuarios.findByIdAndTenantId(gasto.getCargadoPor(),gasto.getTenantId()).ifPresent(u->encolar(gasto.getTenantId(),u.getEmail(),"SIGOCP: gasto rechazado #"+gasto.getId(),"El gasto "+gasto.getConcepto()+" fue rechazado. Motivo: "+gasto.getMotivoRechazo()+". Ingrese a SIGOCP para revisarlo."));}
 public void stock(StockMaterial s){boolean bajo=s.getCantidadActual().compareTo(s.getCantidadMinima())<=0;if(bajo&&!Boolean.TRUE.equals(s.getCotizacionSolicitada()))materiales.findByIdAndTenantId(s.getMaterialId(),s.getTenantId()).ifPresent(m->{if(m.getEmailProveedor()!=null&&!m.getEmailProveedor().isBlank()){encolar(s.getTenantId(),m.getEmailProveedor(),"Solicitud de cotización: "+m.getNombre(),"Solicitamos cotización para reponer "+m.getNombre()+". Existencia actual: "+s.getCantidadActual()+" "+m.getUnidadMedida()+". Stock mínimo: "+s.getCantidadMinima()+". Obra #"+s.getObraId()+". Esta solicitud no constituye una orden de compra.");s.setCotizacionSolicitada(true);}});if(!bajo)s.setCotizacionSolicitada(false);}
 @Scheduled(fixedDelayString="${sigocp.mail.interval:60000}")
 public void enviarPendientes(){if(!enabled||from.isBlank()||sender.getIfAvailable()==null)return;for(var c:correos.findTop20ByEnviadoFalseAndIntentosLessThanOrderByCreatedAtAsc(3)){c.setIntentos(c.getIntentos()+1);try{var msg=new SimpleMailMessage();msg.setFrom(from);msg.setTo(c.getDestinatario());msg.setSubject(c.getAsunto());msg.setText(c.getCuerpo());sender.getObject().send(msg);c.setEnviado(true);c.setUltimoError(null);}catch(Exception e){c.setUltimoError("Falló el envío SMTP; revise la configuración y reintente");logSeguridad.registrar(com.sigocp.enums.TipoEventoSeguridad.ERROR_PROCESO,c.getTenantId(),null,null,"Falló el envío del correo #"+c.getId()+" a "+c.getDestinatario()+" (intento "+c.getIntentos()+" de 3): "+e.getMessage());}correos.save(c);}}
}
