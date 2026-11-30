package com.sigocp.controller;

import com.sigocp.dto.response.DashboardResponse;
import com.sigocp.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MODULO 12 - Dashboard de obra: presupuesto, gastos confirmados,
 * saldo disponible, porcentaje consumido, alertas de stock y avance.
 */
@Tag(name = "Dashboard", description = "Indicadores consolidados de una obra")
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @Operation(summary = "Dashboard de obra",
            description = "Devuelve presupuestoInicial, gastosConfirmados, saldoDisponible, porcentajeConsumido, alertasStock y avance.")
    @GetMapping("/{obraId}")
    public ResponseEntity<DashboardResponse> obtener(@PathVariable Long obraId) {
        return ResponseEntity.ok(dashboardService.obtenerDashboard(obraId));
    }
}
