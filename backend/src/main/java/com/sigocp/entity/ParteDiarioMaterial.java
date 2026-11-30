package com.sigocp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Detalle estructurado de materiales consumidos en un parte diario,
 * usado para descontar automaticamente del stock de la obra.
 */
@Entity
@Table(name = "parte_diario_material")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class ParteDiarioMaterial extends BaseEntity {

    @Column(name = "parte_diario_id", nullable = false)
    private Long parteDiarioId;

    @Column(name = "material_id", nullable = false)
    private Long materialId;

    @Column(nullable = false, precision = 18, scale = 3)
    private BigDecimal cantidad;
}
