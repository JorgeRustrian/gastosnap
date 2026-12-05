package com.gastosnap.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/** Datos de un gasto que se devuelven a la aplicación; fotoUrl es null si no tiene recibo. */
public record GastoResponse(
        Long id,
        String descripcion,
        BigDecimal monto,
        String categoria,
        LocalDate fecha,
        String nota,
        String fotoUrl,
        LocalDateTime fechaRegistro
) {
}
