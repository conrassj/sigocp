package com.sigocp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "stock_material", uniqueConstraints = {
        @UniqueConstraint(name = "uk_stock_obra_material", columnNames = {"obra_id", "material_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class StockMaterial extends BaseEntity {

    @Column(name = "obra_id", nullable = false)
    private Long obraId;
    private Boolean cotizacionSolicitada;

    @Column(name = "material_id", nullable = false)
    private Long materialId;

    @Column(name = "cantidad_actual", nullable = false, precision = 18, scale = 3)
    @Builder.Default
    private BigDecimal cantidadActual = BigDecimal.ZERO;

    @Column(name = "cantidad_minima", nullable = false, precision = 18, scale = 3)
    @Builder.Default
    private BigDecimal cantidadMinima = BigDecimal.ZERO;
}
