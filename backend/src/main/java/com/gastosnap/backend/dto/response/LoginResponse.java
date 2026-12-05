package com.gastosnap.backend.dto.response;

/** Respuesta del inicio de sesión: el token JWT y los datos del usuario. */
public record LoginResponse(String token, UsuarioResponse usuario) {
}
