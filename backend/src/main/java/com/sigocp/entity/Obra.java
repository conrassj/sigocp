package com.sigocp.entity;

import com.sigocp.enums.EstadoObra;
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
import java.time.LocalDate;

@Entity
@Table(name = "obras")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class Obra extends BaseEntity {
    private java.time.LocalDate fechaFin;
    private Boolean publica;
    private String empresaResponsable;
    @Column(length = 2000)
    private String avisos;
    private Long duenoId;
    private Long jefeId;
    private java.math.BigDecimal avance;


    @Column(name = "nombre_proyecto", nullable = false, length = 200)
    private String nombreProyecto;

    @Column(length = 300)
    private String ubicacion;

    @Column(name = "presupuesto_inicial", nullable = false, precision = 18, scale = 2)
    private BigDecimal presupuestoInicial;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private EstadoObra estado = EstadoObra.INICIADA;

    @Column(name = "fecha_inicio")
    private LocalDate fechaInicio;

    @Column(name = "creado_por")
    private Long creadoPor;
}
