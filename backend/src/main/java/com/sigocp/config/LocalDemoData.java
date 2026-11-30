package com.sigocp.config;

import com.sigocp.entity.*;
import com.sigocp.enums.*;
import com.sigocp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Datos ficticios para la presentación académica. Solo perfil local. */
@Component @Profile("local") @RequiredArgsConstructor
public class LocalDemoData implements CommandLineRunner {
 private final TenantRepository tenants; private final UsuarioRepository users; private final ObraRepository obras;
 private final MaterialRepository materiales; private final StockMaterialRepository stock; private final PersonalCampoRepository personal;
 private final GastoRepository gastos; private final EtapaRepository etapas; private final ParteDiarioRepository partes; private final PasswordEncoder encoder;
 @Override @Transactional public void run(String... args){
  if(tenants.count()>0)return;
  var t=tenants.save(Tenant.builder().nombreEmpresa("Constructora Horizonte").identificadorFiscal("30-71234567-8").tipoPlan(TipoPlan.PROFESIONAL).estadoPago(EstadoPago.AL_DIA).build());
  Long tid=t.getId();
  var admin=user(tid,"Sofía Martínez","admin",RolUsuario.ADMIN_TENANT);
  var dueno=user(tid,"Roberto Méndez","dueno",RolUsuario.DUENO_OBRA);
  var jefe=user(tid,"Carlos Gutiérrez","jefe",RolUsuario.JEFE_OBRA);
  var empleado=user(tid,"Juan Pérez","empleado",RolUsuario.OPERARIO);
  String[] names={"Torre Libertad","Paseo Rivadavia","Parque Industrial Norte","Residencias del Lago"};
  String[] addresses={"Av. Libertador 4500, CABA","Av. Rivadavia 8200, Morón","Ruta 8 km 42, Pilar","Costanera Sur 120, Nordelta"};
  int[] budget={12500000,8200000,16800000,9500000},progress={58,32,100,8};
  for(int i=0;i<4;i++){
   var o=Obra.builder().nombreProyecto(names[i]).ubicacion(addresses[i]).presupuestoInicial(BigDecimal.valueOf(budget[i])).fechaInicio(LocalDate.now().minusDays(90)).fechaFin(LocalDate.now().plusDays(120)).empresaResponsable(t.getNombreEmpresa()).publica(i==1||i==2).avisos(i==1?"Corte parcial de calzada de lunes a viernes, de 8 a 17 h. Se mantiene el acceso peatonal.":"").avance(BigDecimal.valueOf(progress[i])).duenoId(dueno.getId()).jefeId(jefe.getId()).creadoPor(admin.getId()).estado(i==2?EstadoObra.FINALIZADA:i==3?EstadoObra.INICIADA:EstadoObra.EN_CURSO).build();o.setTenantId(tid);o=obras.save(o);
   for(int j=0;j<3;j++){var e=new Etapa();e.setTenantId(tid);e.setObraId(o.getId());e.setNombre(new String[]{"Replanteo y preparación","Estructura y ejecución","Inspección y entrega"}[j]);e.setDescripcion(new String[]{"Delimitación del terreno y preparación de la superficie.","Ejecución de trabajos según planos y cronograma.","Control de calidad y entrega final."}[j]);e.setEstado(i==2||j==0?"COMPLETADA":j==1?"EN_CURSO":"PENDIENTE");e.setFecha(LocalDate.now().plusDays(j*30));e.setResponsableId(empleado.getId());etapas.save(e);}
   for(int j=0;j<2;j++){var p=PersonalCampo.builder().nombre(j==0?new String[]{"Juan","Lucía","Martín","Ana"}[i]:new String[]{"Diego","Valentina","Pablo","María"}[i]).apellido(j==0?"Pérez":"Gómez").dni("30000"+i+"0"+j).categoria(j==0?"Oficial albañil":"Técnico de obra").valorHora(BigDecimal.valueOf(j==0?6500:8200)).obraId(o.getId()).usuarioId(i==0&&j==0?empleado.getId():null).build();p.setTenantId(tid);p=personal.save(p);
    var part=ParteDiario.builder().obraId(o.getId()).personalId(p.getId()).fecha(LocalDate.now().minusDays(1)).horasTrabajadas(BigDecimal.valueOf(8)).costoManoObra(p.getValorHora().multiply(BigDecimal.valueOf(8))).tareasRealizadas("Avance de tareas de estructura y control de materiales.").creadoPor(jefe.getId()).build();part.setTenantId(tid);partes.save(part);
   }
   for(int j=0;j<3;j++){var g=Gasto.builder().obraId(o.getId()).proveedor(new String[]{"Loma Negra","Acindar","Servicios del Sur"}[j]).concepto(new String[]{"Materiales · Cemento Portland","Materiales · Acero para estructura","Equipos · Alquiler de maquinaria"}[j]).monto(BigDecimal.valueOf(budget[i]*(j==0?.22:j==1?.16:.08))).fechaComprobante(LocalDate.now().minusDays(12-j*3)).estadoValidacion(j==2?EstadoValidacionGasto.PENDIENTE:EstadoValidacionGasto.CONFIRMADO).cargadoPor(jefe.getId()).validadoPor(j<2?admin.getId():null).build();g.setTenantId(tid);gastos.save(g);}
  }
  String[] mn={"Cemento Portland","Hierro Ø 8 mm","Hierro Ø 12 mm","Ladrillo hueco 18×18×33","Arena gruesa","Cal hidráulica","Caño PVC 110 mm","Cable 2,5 mm²"};
  String[] cat={"Cementos","Hierros","Hierros","Mampuestos","Áridos","Cementos","Plomería","Electricidad"},units={"bolsas","barras","barras","unidades","m³","bolsas","tubos","rollos"};
  int[] qty={450,120,45,5200,15,180,30,8},min={200,100,80,2000,20,100,25,15};
  var first=obras.findAllByTenantId(tid).getFirst();
  for(int i=0;i<mn.length;i++){var m=Material.builder().nombre(mn[i]).categoria(cat[i]).unidadMedida(units[i]).build();m.setTenantId(tid);m=materiales.save(m);var s=StockMaterial.builder().obraId(first.getId()).materialId(m.getId()).cantidadActual(BigDecimal.valueOf(qty[i])).cantidadMinima(BigDecimal.valueOf(min[i])).build();s.setTenantId(tid);stock.save(s);}
 }
 private Usuario user(Long tid,String nombre,String login,RolUsuario rol){var u=Usuario.builder().nombre(nombre).email(login+"@sigocp.demo").passwordHash(encoder.encode("SigoCP2026!")).rol(rol).build();u.setTenantId(tid);return users.save(u);}
}
