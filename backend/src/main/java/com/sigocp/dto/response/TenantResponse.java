package com.sigocp.dto.response;

import com.sigocp.enums.EstadoPago;
import com.sigocp.enums.TipoPlan;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TenantResponse {
    private Long id;
    private String nombreEmpresa;
    private String identificadorFiscal;
    private TipoPlan tipoPlan;
    private EstadoPago estadoPago;
    private LocalDateTime creadoEn;
}
