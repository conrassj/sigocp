package com.sigocp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "personal_campo", uniqueConstraints = {
        @UniqueConstraint(name = "uk_personal_dni_tenant", columnNames = {"dni", "tenant_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = true)
public class PersonalCampo extends BaseEntity {
    private java.math.BigDecimal valorHora;
    private Long obraId;
    private Long usuarioId;


    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(nullable = false, length = 150)
    private String apellido;

    @Column(nullable = false, length = 30)
    private String dni;

    @Column(length = 100)
    private String categoria;
}
