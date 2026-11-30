package com.sigocp.service;
import com.sigocp.entity.Obra;
import com.sigocp.repository.*;
import com.sigocp.security.TenantContext;
import com.sigocp.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
@Service @RequiredArgsConstructor
public class ObraAccess {
 private final ObraRepository obras;
 private final PersonalCampoRepository personal;
 public boolean visible(Long id) {
  var o=obras.findByIdAndTenantId(id,TenantContext.getTenantId()).orElse(null);
  if(o==null)return false;
  String r=TenantContext.getRole(); Long u=TenantContext.getUserId();
  if("ADMIN_TENANT".equals(r)||"SUPER_ADMIN".equals(r))return true;
  if("DUENO_OBRA".equals(r))return u.equals(o.getDuenoId());
  if("JEFE_OBRA".equals(r))return u.equals(o.getJefeId());
  return personal.findAllByTenantId(TenantContext.getTenantId()).stream().anyMatch(p->u.equals(p.getUsuarioId())&&id.equals(p.getObraId()));
 }
 public Obra check(Long id) {
  if(!visible(id))throw new org.springframework.security.access.AccessDeniedException("No tiene acceso a esta obra");
  return obras.findByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow();
 }
 public void writable(Long id){check(id);var o=org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive()?obras.lockByIdAndTenantId(id,TenantContext.getTenantId()).orElseThrow():check(id); if(o.getEstado()==com.sigocp.enums.EstadoObra.PAUSADA||o.getEstado()==com.sigocp.enums.EstadoObra.FINALIZADA)throw new BadRequestException("La obra esta pausada o finalizada: solo lectura");}
}
