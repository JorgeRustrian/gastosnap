package com.gastosnap.backend.service;

import com.gastosnap.backend.exception.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/**
 * Guarda las fotografías de los recibos como archivos en la carpeta
 * uploads/recibos del servidor. Cada archivo recibe un nombre aleatorio (UUID)
 * y queda publicado en la URL /uploads/recibos/<nombre>.
 */
@Service
public class ReciboService {

    public static final String RUTA_PUBLICA = "/uploads/recibos/";

    private static final Logger log = LoggerFactory.getLogger(ReciboService.class);

    private final Path carpeta;

    public ReciboService(@Value("${app.recibos.carpeta}") String carpeta) {
        this.carpeta = Path.of(carpeta).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.carpeta);
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo crear la carpeta " + this.carpeta, e);
        }
    }

    public Path getCarpeta() {
        return carpeta;
    }

    /** Revisa que la imagen sea JPG o PNG, la guarda y devuelve el nombre del archivo. */
    public String guardar(MultipartFile archivo) {
        byte[] bytes = leerBytes(archivo);
        String extension = detectarExtension(bytes);
        if (extension == null) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "La fotografía debe ser una imagen JPG o PNG");
        }

        String nombre = UUID.randomUUID() + extension;
        try {
            Files.write(carpeta.resolve(nombre), bytes);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "No se pudo guardar la fotografía");
        }
        return nombre;
    }

    /** Borra el archivo del recibo, si el gasto tenía uno. */
    public void borrar(String nombre) {
        if (nombre == null) {
            return;
        }
        try {
            Files.deleteIfExists(carpeta.resolve(nombre));
        } catch (IOException e) {
            log.warn("No se pudo borrar el recibo {}", nombre, e);
        }
    }

    /** URL completa de la fotografía, armada con la dirección por la que llegó la petición. */
    public String url(String nombre) {
        if (nombre == null) {
            return null;
        }
        return ServletUriComponentsBuilder.fromCurrentContextPath()
                .path(RUTA_PUBLICA)
                .path(nombre)
                .toUriString();
    }

    private byte[] leerBytes(MultipartFile archivo) {
        try {
            return archivo.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se pudo leer la fotografía");
        }
    }

    /**
     * Revisa los primeros bytes del archivo para saber si de verdad es una
     * imagen JPG o PNG, sin confiar en el tipo que declara quien la envía.
     */
    private String detectarExtension(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8
                && (b[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
            return ".png";
        }
        return null;
    }
}
