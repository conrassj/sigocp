package com.sigocp.dto.request;

import com.sigocp.enums.RolUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UsuarioRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "El email debe ser valido")
    private String email;
    @jakarta.validation.constraints.Pattern(regexp="^$|\\+[1-9][0-9]{7,14}$",message="Use teléfono internacional, por ejemplo +549...")
    private String telefono;
    private Boolean dobleFactor;

    @Size(min = 8, message = "La contrasena debe tener al menos 8 caracteres")
    private String password;

    @NotNull(message = "El rol es obligatorio")
    private RolUsuario rol;

    private Boolean activo;
}
