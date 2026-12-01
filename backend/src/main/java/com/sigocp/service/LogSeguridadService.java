package com.sigocp.service;

import com.sigocp.entity.LogSeguridad;
import com.sigocp.enums.TipoEventoSeguridad;
import com.sigocp.repository.LogSeguridadRepository;
import com.sigocp.security.TenantContext;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Unico punto de escritura del registro de seguridad (tabla log_seguridad).
 *
 * Cada evento se guarda en su propia transaccion, para que quede registrado
 * aunque la operacion que lo origino se deshaga (por ejemplo, un login
 * fallido). Ademas se escribe en el log del servidor con el nombre
 * "SEGURIDAD". Un fallo al registrar nunca interrumpe la operacion original.
 */
@Service
public class LogSeguridadService {

    private static final Logger log = LoggerFactory.getLogger("SEGURIDAD");
    private static final int MAX_DETALLE = 1000;
    private static final int MAX_RESULTADOS = 500;

    private final LogSeguridadRepository repository;
    private final TransactionTemplate nuevaTransaccion;
    private final int diasRetencion;

    public LogSeguridadService(LogSeguridadRepository repository,
                               PlatformTransactionManager transactionManager,
                               @Value("${sigocp.seguridad.retencion-dias:180}") int diasRetencion) {
        this.repository = repository;
        this.nuevaTransaccion = new TransactionTemplate(transactionManager);
        this.nuevaTransaccion.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.diasRetencion = diasRetencion;
    }

    /** Registra un evento del usuario de la sesion actual (si hay uno). */
    public void registrar(TipoEventoSeguridad tipo, String detalle) {
        registrar(tipo, TenantContext.getTenantId(), TenantContext.getUserId(), null, detalle);
    }

    /** Registra un evento indicando empresa, usuario y email de forma explicita (por ejemplo, en el login). */
    public void registrar(TipoEventoSeguridad tipo, Long tenantId, Long usuarioId, String email, String detalle) {
        try {
            HttpServletRequest request = requestActual();
            LogSeguridad evento = LogSeguridad.builder()
                    .tenantId(tenantId)
                    .fecha(LocalDateTime.now())
                    .tipo(tipo)
                    .usuarioId(usuarioId)
                    .email(recortar(email, 150))
                    .ip(request == null ? null : recortar(request.getRemoteAddr(), 64))
                    .metodo(request == null ? null : request.getMethod())
                    .ruta(request == null ? null : recortar(request.getRequestURI(), 300))
                    .detalle(recortar(detalle, MAX_DETALLE))
                    .build();

            log.warn("{} tenant={} usuario={} email={} ip={} {} {} - {}", tipo, tenantId, usuarioId,
                    evento.getEmail(), evento.getIp(), evento.getMetodo(), evento.getRuta(), evento.getDetalle());

            nuevaTransaccion.executeWithoutResult(status -> repository.save(evento));
        } catch (Exception ex) {
            log.error("No se pudo guardar el evento de seguridad {}: {}", tipo, ex.getMessage());
        }
    }

    /** Eventos de la empresa de la sesion actual en los ultimos dias, del mas reciente al mas antiguo. */
    public List<LogSeguridad> listar(TipoEventoSeguridad tipo, int dias, int limite) {
        int diasValidos = Math.max(1, Math.min(dias, diasRetencion));
        int limiteValido = Math.max(1, Math.min(limite, MAX_RESULTADOS));
        return repository.buscar(TenantContext.getTenantId(), tipo,
                LocalDateTime.now().minusDays(diasValidos), PageRequest.of(0, limiteValido));
    }

    /** Borra una vez por dia los eventos mas antiguos que el periodo de retencion. */
    @Scheduled(cron = "${sigocp.seguridad.limpieza-cron:0 30 3 * * *}")
    public void eliminarAntiguos() {
        try {
            int borrados = nuevaTransaccion.execute(status ->
                    repository.eliminarAnterioresA(LocalDateTime.now().minusDays(diasRetencion)));
            if (borrados > 0) {
                log.info("Se eliminaron {} eventos de seguridad con mas de {} dias", borrados, diasRetencion);
            }
        } catch (Exception ex) {
            log.error("No se pudo depurar el registro de seguridad: {}", ex.getMessage());
        }
    }

    private static HttpServletRequest requestActual() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs
                ? attrs.getRequest()
                : null;
    }

    private static String recortar(String valor, int max) {
        if (valor == null) return null;
        return valor.length() <= max ? valor : valor.substring(0, max);
    }
}
