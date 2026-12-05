package com.gastosnap.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

/** Datos que envía la aplicación para iniciar sesión. */
public record LoginRequest(

        @NotBlank(message = "El correo es obligatorio")
        String correo,

        @NotBlank(message = "La contraseña es obligatoria")
        String password
) {
}
