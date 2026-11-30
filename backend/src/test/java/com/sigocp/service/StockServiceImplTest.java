package com.sigocp.service;

import com.sigocp.dto.request.StockMovimientoRequest;
import com.sigocp.dto.response.StockMaterialResponse;
import com.sigocp.entity.Material;
import com.sigocp.entity.Obra;
import com.sigocp.entity.StockMaterial;
import com.sigocp.enums.TipoMovimientoStock;
import com.sigocp.exception.BadRequestException;
import com.sigocp.repository.MaterialRepository;
import com.sigocp.repository.MovimientoStockRepository;
import com.sigocp.repository.ObraRepository;
import com.sigocp.repository.StockMaterialRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.impl.StockServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Pruebas del Modulo 7 (Stock): movimientos de ENTRADA/SALIDA y la
 * regla de negocio "si cantidadActual <= cantidadMinima, se genera
 * una alerta automatica" (se expone via el flag alertaStockBajo).
 */
@ExtendWith(MockitoExtension.class)
class StockServiceImplTest {

    @Mock
    private StockMaterialRepository stockMaterialRepository;
    @Mock
    private MaterialRepository materialRepository;
    @Mock
    private ObraRepository obraRepository;
    @Mock
    private MovimientoStockRepository movimientoStockRepository;

    @Mock private com.sigocp.service.ObraAccess access;

    @Mock private CorreoService correo;

    @InjectMocks
    private StockServiceImpl stockService;

    @BeforeEach
    void setUp() {
        TenantContext.setTenantId(1L);
        TenantContext.setUserId(10L);
    }

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    void registrarMovimiento_salidaQueDejaStockBajoElMinimo_deberiaMarcarAlerta() {
        Obra obra = new Obra();
        obra.setId(1L);
        obra.setTenantId(1L);

        Material material = Material.builder().nombre("Cemento").build();
        material.setId(2L);
        material.setTenantId(1L);

        StockMaterial stock = StockMaterial.builder()
                .obraId(1L)
                .materialId(2L)
                .cantidadActual(BigDecimal.valueOf(15))
                .cantidadMinima(BigDecimal.valueOf(10))
                .build();
        stock.setId(3L);
        stock.setTenantId(1L);

        when(obraRepository.findByIdAndTenantId(1L, 1L)).thenReturn(Optional.of(obra));
        when(materialRepository.findByIdAndTenantId(2L, 1L)).thenReturn(Optional.of(material));
        when(stockMaterialRepository.findByObraIdAndMaterialIdAndTenantId(1L, 2L, 1L)).thenReturn(Optional.of(stock));
        when(stockMaterialRepository.save(any(StockMaterial.class))).thenAnswer(inv -> inv.getArgument(0));

        StockMovimientoRequest request = new StockMovimientoRequest();
        request.setObraId(1L);
        request.setMaterialId(2L);
        request.setTipo(TipoMovimientoStock.SALIDA);
        request.setCantidad(BigDecimal.valueOf(8));

        StockMaterialResponse response = stockService.registrarMovimiento(request);

        assertThat(response.getCantidadActual()).isEqualByComparingTo(BigDecimal.valueOf(7));
        assertThat(response.isAlertaStockBajo()).isTrue();
        org.mockito.Mockito.verify(correo).stock(stock);
    }

    @Test
    void registrarMovimiento_salidaSinStockSuficiente_deberiaLanzarExcepcion() {
        Obra obra = new Obra();
        obra.setId(1L);
        obra.setTenantId(1L);

        Material material = Material.builder().nombre("Arena").build();
        material.setId(2L);
        material.setTenantId(1L);

        StockMaterial stock = StockMaterial.builder()
                .obraId(1L)
                .materialId(2L)
                .cantidadActual(BigDecimal.valueOf(5))
                .cantidadMinima(BigDecimal.valueOf(10))
                .build();
        stock.setTenantId(1L);

        when(obraRepository.findByIdAndTenantId(1L, 1L)).thenReturn(Optional.of(obra));
        when(materialRepository.findByIdAndTenantId(2L, 1L)).thenReturn(Optional.of(material));
        when(stockMaterialRepository.findByObraIdAndMaterialIdAndTenantId(1L, 2L, 1L)).thenReturn(Optional.of(stock));

        StockMovimientoRequest request = new StockMovimientoRequest();
        request.setObraId(1L);
        request.setMaterialId(2L);
        request.setTipo(TipoMovimientoStock.SALIDA);
        request.setCantidad(BigDecimal.valueOf(20));

        assertThatThrownBy(() -> stockService.registrarMovimiento(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("insuficiente");
    }
}
