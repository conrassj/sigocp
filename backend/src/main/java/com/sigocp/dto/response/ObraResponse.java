package com.sigocp.dto.response;

import com.sigocp.enums.EstadoObra;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ObraResponse {
    private java.time.LocalDate fechaFin;
    private Boolean publica;
    private String empresaResponsable;
    private String avisos;
    private Long duenoId;
    private Long jefeId;
    private java.math.BigDecimal avance;

    private Long id;
    private Long tenantId;
    private String nombreProyecto;
    private String ubicacion;
    private BigDecimal presupuestoInicial;
    private EstadoObra estado;
    private LocalDate fechaInicio;
    private Long creadoPor;
}
