package com.gastosnap.backend.exception;

import org.springframework.http.HttpStatus;

import java.util.Map;

/**
 * Error esperado de la API (correo repetido, credenciales incorrectas, gasto
 * inexistente, datos inválidos...). Lleva el código HTTP con el que se debe
 * responder y, en los errores de validación, el mensaje de cada campo.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, String> errores;

    public ApiException(HttpStatus status, String message) {
        this(status, message, null);
    }

    public ApiException(HttpStatus status, String message, Map<String, String> errores) {
        super(message);
        this.status = status;
        this.errores = errores;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, String> getErrores() {
        return errores;
    }
}
