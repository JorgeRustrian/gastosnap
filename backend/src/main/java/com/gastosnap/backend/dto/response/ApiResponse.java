package com.gastosnap.backend.dto.response;

/**
 * Formato único de todas las respuestas JSON de la API:
 * success indica si la petición salió bien, message trae un texto para
 * mostrar al usuario y body los datos. En los errores de validación (422)
 * body trae el mensaje de cada campo inválido.
 */
public record ApiResponse<T>(boolean success, String message, T body) {

    public static <T> ApiResponse<T> ok(String message, T body) {
        return new ApiResponse<>(true, message, body);
    }

    public static <T> ApiResponse<T> error(String message, T body) {
        return new ApiResponse<>(false, message, body);
    }
}
