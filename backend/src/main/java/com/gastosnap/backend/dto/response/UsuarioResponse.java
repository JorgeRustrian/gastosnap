package com.gastosnap.backend.dto.response;

import com.gastosnap.backend.entity.Usuario;

/** Datos del usuario que se devuelven a la aplicación (nunca la contraseña). */
public record UsuarioResponse(Long id, String nombre, String correo) {

    public static UsuarioResponse de(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getNombre(), usuario.getCorreo());
    }
}
