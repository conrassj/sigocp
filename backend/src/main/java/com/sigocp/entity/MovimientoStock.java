package com.sigocp.entity;

import com.sigocp.enums.TipoMovimientoStock;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Registro historico de movimientos de stock (entradas/salidas).
 */
@Entity
@Table(name = "movimiento_stock")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class MovimientoStock extends BaseEntity {

    @Column(name = "obra_id", nullable = false)
    private Long obraId;

    @Column(name = "material_id", nullable = false)
    private Long materialId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMovimientoStock tipo;

    @Column(nullable = false, precision = 18, scale = 3)
    private BigDecimal cantidad;

    @Column(name = "registrado_por")
    private Long registradoPor;

    @Column(length = 300)
    private String observacion;
}
