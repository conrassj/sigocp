package com.sigocp.controller;

import com.sigocp.entity.LogSeguridad;
import com.sigocp.enums.TipoEventoSeguridad;
import com.sigocp.service.LogSeguridadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Consulta de solo lectura del registro de seguridad. Cada administrador ve
 * unicamente los eventos de su propia empresa.
 */
@Tag(name = "Seguridad", description = "Registro de ingresos, accesos denegados y errores")
@RestController
@RequestMapping("/api/seguridad")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_TENANT')")
public class LogSeguridadController {

    private final LogSeguridadService logSeguridadService;

    @Operation(summary = "Listar eventos de seguridad",
            description = "Eventos de la empresa en los ultimos dias, del mas reciente al mas antiguo (maximo 500).")
    @GetMapping("/eventos")
    public List<LogSeguridad> listar(@RequestParam(required = false) TipoEventoSeguridad tipo,
                                     @RequestParam(defaultValue = "7") int dias,
                                     @RequestParam(defaultValue = "200") int limite) {
        return logSeguridadService.listar(tipo, dias, limite);
    }
}
