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
import java.time.LocalDate;

@Entity
@Table(name = "parte_diario")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class ParteDiario extends BaseEntity {
    private Long personalId;
    private java.math.BigDecimal costoManoObra;


    @Column(name = "obra_id", nullable = false)
    private Long obraId;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(name = "horas_trabajadas", nullable = false, precision = 6, scale = 2)
    private BigDecimal horasTrabajadas;

    @Column(name = "tareas_realizadas", length = 2000)
    private String tareasRealizadas;

    /**
     * Descripcion textual del material consumido reportado en el parte
     * (el detalle estructurado se descuenta via material_consumido_detalle).
     */
    @Column(name = "material_consumido", length = 2000)
    private String materialConsumido;

    @Column(name = "creado_por")
    private Long creadoPor;
}
