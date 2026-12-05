package com.gastosnap.backend.dto.request;

/**
 * Campos de texto del formulario multipart con el que la aplicación envía un
 * gasto (la fotografía llega aparte, en el campo "foto"). Se reciben como texto
 * y GastoService los valida para responder 422 con un mensaje por campo.
 */
public record GastoRequest(
        String descripcion,
        String monto,
        String categoria,
        String fecha,
        String nota
) {
}
