package com.sigocp.service.impl;

import com.sigocp.dto.response.DashboardResponse;
import com.sigocp.entity.Material;
import com.sigocp.entity.Obra;
import com.sigocp.entity.StockMaterial;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.repository.GastoRepository;
import com.sigocp.repository.MaterialRepository;
import com.sigocp.repository.ObraRepository;
import com.sigocp.repository.StockMaterialRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {
    private final com.sigocp.service.ObraAccess access;


    private final com.sigocp.repository.ParteDiarioRepository partes;
    private final ObraRepository obraRepository;
    private final GastoRepository gastoRepository;
    private final StockMaterialRepository stockMaterialRepository;
    private final MaterialRepository materialRepository;

    @Override
    public DashboardResponse obtenerDashboard(Long obraId) {
        Long tenantId = TenantContext.getTenantId();
        access.check(obraId);

        Obra obra = obraRepository.findByIdAndTenantId(obraId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Obra no encontrada con id: " + obraId));

        BigDecimal presupuestoInicial = obra.getPresupuestoInicial() != null ? obra.getPresupuestoInicial() : BigDecimal.ZERO;
        BigDecimal gastosConfirmados = gastoRepository.sumMontoConfirmadoByObra(obraId, tenantId);
        gastosConfirmados = gastosConfirmados.add(partes.findAllByTenantId(tenantId).stream().filter(p -> obraId.equals(p.getObraId())).map(p -> p.getCostoManoObra()==null?BigDecimal.ZERO:p.getCostoManoObra()).reduce(BigDecimal.ZERO,BigDecimal::add));
        BigDecimal saldoDisponible = presupuestoInicial.subtract(gastosConfirmados);

        BigDecimal porcentajeConsumido = BigDecimal.ZERO;
        if (presupuestoInicial.compareTo(BigDecimal.ZERO) > 0) {
            porcentajeConsumido = gastosConfirmados
                    .multiply(BigDecimal.valueOf(100))
                    .divide(presupuestoInicial, 2, RoundingMode.HALF_UP);
        }

        List<StockMaterial> stockBajo = stockMaterialRepository.findAllByTenantId(tenantId).stream()
                .filter(s -> s.getObraId().equals(obraId))
                .filter(s -> s.getCantidadActual().compareTo(s.getCantidadMinima()) <= 0)
                .toList();

        List<DashboardResponse.AlertaStock> alertas = stockBajo.stream()
                .map(s -> DashboardResponse.AlertaStock.builder()
                        .materialId(s.getMaterialId())
                        .nombreMaterial(materialRepository.findByIdAndTenantId(s.getMaterialId(), tenantId)
                                .map(Material::getNombre)
                                .orElse("Material eliminado"))
                        .cantidadActual(s.getCantidadActual())
                        .cantidadMinima(s.getCantidadMinima())
                        .build())
                .toList();

        // El avance se calcula en base al porcentaje de presupuesto consumido
        // como aproximacion inicial; puede evolucionar a una metrica basada
        // en actividades/partes diarios completados.
        BigDecimal avance = obra.getAvance()==null?BigDecimal.ZERO:obra.getAvance();

        return DashboardResponse.builder()
                .obraId(obra.getId())
                .nombreProyecto(obra.getNombreProyecto())
                .presupuestoInicial(presupuestoInicial)
                .gastosConfirmados(gastosConfirmados)
                .saldoDisponible(saldoDisponible)
                .porcentajeConsumido(porcentajeConsumido)
                .alertasStock(alertas)
                .avance(avance)
                .build();
    }
}
