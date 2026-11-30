package com.sigocp.service;
import com.sigocp.entity.Usuario;
import com.sigocp.exception.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
@Service
public class SmsVerification {
 @Value("${sigocp.sms.account:}") private String account;
 @Value("${sigocp.sms.token:}") private String token;
 @Value("${sigocp.sms.service:}") private String service;
 private final Map<Long,Long> enviados=new ConcurrentHashMap<>();
 private final HttpClient client=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
 private String call(String action,String body){
  if(account.isBlank()||token.isBlank()||!service.matches("VA[a-fA-F0-9]{32}"))throw new BadRequestException("El administrador debe configurar Twilio Verify para habilitar SMS");
  try{var request=HttpRequest.newBuilder(URI.create("https://verify.twilio.com/v2/Services/"+service+"/"+action)).timeout(Duration.ofSeconds(15)).header("Authorization","Basic "+Base64.getEncoder().encodeToString((account+":"+token).getBytes(StandardCharsets.UTF_8))).header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(body)).build();var r=client.send(request,HttpResponse.BodyHandlers.ofString());if(r.statusCode()<200||r.statusCode()>=300)throw new BadRequestException("No se pudo verificar el SMS. Revise el código o intente más tarde");return r.body();}catch(java.io.IOException e){throw new BadRequestException("Servicio SMS no disponible");}catch(InterruptedException e){Thread.currentThread().interrupt();throw new BadRequestException("Verificación interrumpida");}
 }
 public synchronized void enviar(Usuario u){long now=System.currentTimeMillis();if(enviados.getOrDefault(u.getId(),0L)>now-60000)return;call("Verifications","To="+URLEncoder.encode(u.getTelefono(),StandardCharsets.UTF_8)+"&Channel=sms");enviados.put(u.getId(),now);if(enviados.size()>10000)enviados.entrySet().removeIf(e->e.getValue()<now-3600000);}
 public void verificar(Usuario u,String codigo){if(!codigo.matches("[0-9]{4,10}"))throw new UnauthorizedException("Código SMS inválido");String result=call("VerificationCheck","To="+URLEncoder.encode(u.getTelefono(),StandardCharsets.UTF_8)+"&Code="+codigo);try{var node=new com.fasterxml.jackson.databind.ObjectMapper().readTree(result);if(!"approved".equals(node.path("status").asText()))throw new UnauthorizedException("Código SMS inválido o vencido");enviados.remove(u.getId());}catch(java.io.IOException e){throw new UnauthorizedException("No se pudo verificar el código SMS");}}
}
