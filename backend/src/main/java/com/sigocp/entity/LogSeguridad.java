package com.sigocp.entity;

import com.sigocp.enums.TipoEventoSeguridad;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Registro de seguridad: ingresos, ingresos fallidos, accesos denegados y
 * errores de procesos importantes.
 *
 * No extiende BaseEntity porque algunos eventos ocurren antes de conocer la
 * empresa (por ejemplo, un pedido sin token): en ese caso tenant_id queda
 * vacio. Los registros solo se insertan, nunca se modifican.
 */
@Entity
@Table(name = "log_seguridad", indexes = {
        @Index(name = "idx_log_seguridad_tenant_fecha", columnList = "tenant_id, fecha"),
        @Index(name = "idx_log_seguridad_fecha", columnList = "fecha")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LogSeguridad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id")
    private Long tenantId;

    @Column(nullable = false, updatable = false)
    private LocalDateTime fecha;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30, updatable = false)
    private TipoEventoSeguridad tipo;

    @Column(name = "usuario_id", updatable = false)
    private Long usuarioId;

    @Column(length = 150, updatable = false)
    private String email;

    @Column(length = 64, updatable = false)
    private String ip;

    @Column(length = 10, updatable = false)
    private String metodo;

    @Column(length = 300, updatable = false)
    private String ruta;

    @Column(length = 1000, updatable = false)
    private String detalle;
}
