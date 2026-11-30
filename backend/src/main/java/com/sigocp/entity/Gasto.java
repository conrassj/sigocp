package com.sigocp.entity;

import com.sigocp.enums.EstadoValidacionGasto;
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
@Table(name = "gastos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class Gasto extends BaseEntity {

    @Column(name = "obra_id", nullable = false)
    private Long obraId;

    @Column(nullable = false, length = 200)
    private String proveedor;

    @Column(nullable = false, length = 300)
    private String concepto;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal monto;

    @Column(name = "fecha_comprobante", nullable = false)
    private LocalDate fechaComprobante;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_validacion", nullable = false, length = 20)
    @Builder.Default
    private EstadoValidacionGasto estadoValidacion = EstadoValidacionGasto.PENDIENTE;

    @Column(name = "pdf_factura_url", length = 500)
    private String pdfFacturaUrl;

    @Column(name = "cargado_por")
    private Long cargadoPor;

    @Column(name = "validado_por")
    private Long validadoPor;
    @Column(length=1000)
    private String motivoRechazo;
}
