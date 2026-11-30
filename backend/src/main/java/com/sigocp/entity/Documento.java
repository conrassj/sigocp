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

import java.time.LocalDateTime;

@Entity
@Table(name = "documentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class Documento extends BaseEntity {

    @Column(name = "gasto_id")
    private Long gastoId;

    @Column(name = "nombre_archivo", nullable = false, length = 300)
    private String nombreArchivo;

    /**
     * URL del recurso. En el entorno actual apunta a almacenamiento local;
     * preparado para reemplazarse por una URL de AWS S3 en produccion.
     */
    @Column(nullable = false, length = 1000)
    private String url;

    @Column(name = "fecha_carga", nullable = false)
    @Builder.Default
    private LocalDateTime fechaCarga = LocalDateTime.now();
}
