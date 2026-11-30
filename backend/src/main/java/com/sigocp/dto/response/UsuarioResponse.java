package com.sigocp.dto.response;

import com.sigocp.enums.RolUsuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponse {
    private Long id;
    private Long tenantId;
    private String nombre;
    private String email;
    private String telefono;
    private Boolean dobleFactor;
    private RolUsuario rol;
    private Boolean activo;
}
