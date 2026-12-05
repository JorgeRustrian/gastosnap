package com.gastosnap.backend.exception;

import com.gastosnap.backend.dto.response.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;

import java.util.LinkedHashMap;
import java.util.Map;

/** Convierte cada error en una respuesta JSON con su código HTTP y un mensaje. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiResponse<Object>> manejarApi(ApiException e) {
        return responder(e.getStatus(), e.getMessage(), e.getErrores());
    }

    /** Datos del registro o del login que no pasan las validaciones (422). */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> manejarValidacion(
            MethodArgumentNotValidException e) {
        Map<String, String> errores = new LinkedHashMap<>();
        for (FieldError error : e.getBindingResult().getFieldErrors()) {
            errores.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        String mensaje = errores.values().stream()
                .findFirst()
                .orElse("Los datos enviados no son válidos");
        return responder(HttpStatus.UNPROCESSABLE_CONTENT, mensaje, errores);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Object>> manejarCuerpoInvalido(
            HttpMessageNotReadableException e) {
        return responder(HttpStatus.BAD_REQUEST, "El cuerpo de la petición no es válido", null);
    }

    /** Por ejemplo DELETE /gastos/abc: el id tiene que ser un número. */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Object>> manejarParametroInvalido(
            MethodArgumentTypeMismatchException e) {
        return responder(HttpStatus.BAD_REQUEST,
                "El valor de " + e.getName() + " no es válido", null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Object>> manejarImagenGrande(
            MaxUploadSizeExceededException e) {
        return responder(HttpStatus.CONTENT_TOO_LARGE,
                "La fotografía no puede pesar más de 5 MB", null);
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ApiResponse<Object>> manejarMultipart(MultipartException e) {
        return responder(HttpStatus.BAD_REQUEST, "No se pudo leer el formulario enviado", null);
    }

    /** Cualquier otro error: los de Spring conservan su código (404, 405...), el resto es 500. */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> manejarGeneral(Exception e) {
        if (e instanceof ErrorResponse errorDeSpring) {
            HttpStatusCode status = errorDeSpring.getStatusCode();
            String mensaje = status.value() == 404
                    ? "No se encontró lo que se buscaba"
                    : "La petición no se pudo procesar";
            return responder(status, mensaje, null);
        }
        log.error("Error no controlado", e);
        return responder(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error en el servidor", null);
    }

    private ResponseEntity<ApiResponse<Object>> responder(HttpStatusCode status, String mensaje,
                                                          Object detalle) {
        return ResponseEntity.status(status).body(ApiResponse.error(mensaje, detalle));
    }
}
