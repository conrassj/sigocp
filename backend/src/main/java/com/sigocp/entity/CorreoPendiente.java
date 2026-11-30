package com.sigocp.entity;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor
public class CorreoPendiente extends BaseEntity {
 private String destinatario;
 private String asunto;
 @Column(length=4000) private String cuerpo;
 private boolean enviado;
 private int intentos;
 private String ultimoError;
}
