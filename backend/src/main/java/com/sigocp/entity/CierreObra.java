package com.sigocp.entity;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor
public class CierreObra extends BaseEntity {
    private Long obraId;
    private Long usuarioId;
    @Lob @com.fasterxml.jackson.annotation.JsonIgnore private byte[] informe;
}
