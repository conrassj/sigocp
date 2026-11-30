package com.sigocp.entity;
import jakarta.persistence.*;import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor public class Etapa extends BaseEntity {
 private Long obraId; private String nombre; @Column(length=2000) private String descripcion; private String estado; private java.time.LocalDate fecha; private Long responsableId;
}
