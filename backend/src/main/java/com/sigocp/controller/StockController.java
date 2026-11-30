package com.sigocp.controller;

import com.sigocp.dto.request.StockMovimientoRequest;
import com.sigocp.dto.response.StockMaterialResponse;
import com.sigocp.service.StockService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * MODULO 7 - Stock de materiales por obra.
 * Genera alerta automatica (registrada en logs) cuando
 * cantidadActual <= cantidadMinima.
 */
@Tag(name = "Stock", description = "Gestion de stock de materiales por obra")
@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;
    private final com.sigocp.repository.MovimientoStockRepository movimientos;
    private final com.sigocp.service.ObraAccess access;
    @GetMapping("/movimientos")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA','DUENO_OBRA')")
    public Object movimientos(){return movimientos.findAllByTenantId(com.sigocp.security.TenantContext.getTenantId()).stream().filter(m->access.visible(m.getObraId())).toList();}

    @Operation(summary = "Listar stock", description = "Lista el stock de materiales de todas las obras del tenant.")
    @GetMapping
    public ResponseEntity<List<StockMaterialResponse>> listar() {
        return ResponseEntity.ok(stockService.listar());
    }

    @Operation(summary = "Registrar movimiento de stock", description = "Registra una ENTRADA o SALIDA de material para una obra.")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN_TENANT','JEFE_OBRA')")
    @PostMapping("/movimiento")
    public ResponseEntity<StockMaterialResponse> registrarMovimiento(@Valid @RequestBody StockMovimientoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stockService.registrarMovimiento(request));
    }
}
