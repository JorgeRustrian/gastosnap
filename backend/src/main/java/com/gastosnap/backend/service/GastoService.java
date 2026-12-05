package com.gastosnap.backend.service;

import com.gastosnap.backend.dto.request.GastoRequest;
import com.gastosnap.backend.dto.response.GastoResponse;
import com.gastosnap.backend.entity.Gasto;
import com.gastosnap.backend.entity.Usuario;
import com.gastosnap.backend.exception.ApiException;
import com.gastosnap.backend.repository.GastoRepository;
import com.gastosnap.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Lógica de los gastos: validarlos, crearlos, listarlos y eliminarlos. */
@Service
public class GastoService {

    /** Categorías permitidas: las mismas opciones del ion-select de la aplicación. */
    public static final List<String> CATEGORIAS =
            List.of("Alimentación", "Transporte", "Servicios", "Entretenimiento", "Otros");

    /** Desde este monto la fotografía del recibo es obligatoria. */
    private static final BigDecimal MONTO_CON_FOTO = new BigDecimal("100.00");

    /** Lo máximo que cabe en la columna DECIMAL(10,2). */
    private static final BigDecimal MONTO_MAXIMO = new BigDecimal("99999999.99");

    private final GastoRepository gastoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ReciboService reciboService;
    private final ZoneId zona;

    public GastoService(GastoRepository gastoRepository,
                        UsuarioRepository usuarioRepository,
                        ReciboService reciboService,
                        @Value("${app.zona-horaria}") String zonaHoraria) {
        this.gastoRepository = gastoRepository;
        this.usuarioRepository = usuarioRepository;
        this.reciboService = reciboService;
        this.zona = ZoneId.of(zonaHoraria);
    }

    /** Solo los gastos del usuario del token. */
    @Transactional(readOnly = true)
    public List<GastoResponse> listar(Long usuarioId) {
        return gastoRepository.findByUsuarioIdOrderByFechaDescIdDesc(usuarioId).stream()
                .map(this::aRespuesta)
                .toList();
    }

    @Transactional
    public GastoResponse crear(Long usuarioId, GastoRequest datos, MultipartFile foto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED,
                        "La sesión ya no es válida"));
        boolean traeFoto = foto != null && !foto.isEmpty();

        Gasto gasto = validar(datos, traeFoto);
        gasto.setUsuario(usuario);
        gasto.setFechaRegistro(LocalDateTime.now(zona).truncatedTo(ChronoUnit.SECONDS));
        if (traeFoto) {
            gasto.setFoto(reciboService.guardar(foto));
        }

        try {
            gastoRepository.saveAndFlush(gasto);
        } catch (RuntimeException e) {
            // Si el gasto no se pudo guardar, no se deja el archivo suelto
            reciboService.borrar(gasto.getFoto());
            throw e;
        }
        return aRespuesta(gasto);
    }

    /**
     * Se busca el gasto por su id y por el usuario del token: si es de otra
     * persona se responde 404, igual que si no existiera.
     */
    @Transactional
    public void eliminar(Long usuarioId, Long gastoId) {
        Gasto gasto = gastoRepository.findByIdAndUsuarioId(gastoId, usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "No se encontró el gasto"));
        gastoRepository.delete(gasto);
        gastoRepository.flush();
        reciboService.borrar(gasto.getFoto());
    }

    /**
     * Revisa las mismas reglas que el formulario de la aplicación y junta un
     * mensaje por cada campo inválido. Si hay alguno, responde 422.
     */
    private Gasto validar(GastoRequest datos, boolean traeFoto) {
        Map<String, String> errores = new LinkedHashMap<>();

        String descripcion = limpiar(datos.descripcion());
        if (descripcion == null) {
            errores.put("descripcion", "La descripción es obligatoria");
        } else if (descripcion.length() < 3) {
            errores.put("descripcion", "La descripción debe tener al menos 3 caracteres");
        } else if (descripcion.length() > 50) {
            errores.put("descripcion", "La descripción no puede pasar de 50 caracteres");
        }

        BigDecimal monto = leerMonto(limpiar(datos.monto()), errores);

        String categoria = limpiar(datos.categoria());
        if (categoria == null) {
            errores.put("categoria", "La categoría es obligatoria");
        } else if (!CATEGORIAS.contains(categoria)) {
            errores.put("categoria", "La categoría no es válida");
        }

        LocalDate fecha = leerFecha(limpiar(datos.fecha()), errores);

        String nota = limpiar(datos.nota());
        if (nota != null && nota.length() > 150) {
            errores.put("nota", "La nota no puede pasar de 150 caracteres");
        } else if (nota == null && "Otros".equals(categoria)) {
            errores.put("nota", "La nota es obligatoria cuando la categoría es Otros");
        }

        if (monto != null && monto.compareTo(MONTO_CON_FOTO) >= 0 && !traeFoto) {
            errores.put("foto",
                    "La fotografía del recibo es obligatoria para montos de Q100.00 o más");
        }

        if (!errores.isEmpty()) {
            String primerError = errores.values().iterator().next();
            throw new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, primerError, errores);
        }

        Gasto gasto = new Gasto();
        gasto.setDescripcion(descripcion);
        gasto.setMonto(monto);
        gasto.setCategoria(categoria);
        gasto.setFecha(fecha);
        gasto.setNota(nota);
        return gasto;
    }

    private BigDecimal leerMonto(String texto, Map<String, String> errores) {
        if (texto == null) {
            errores.put("monto", "El monto es obligatorio");
            return null;
        }
        BigDecimal monto;
        try {
            monto = new BigDecimal(texto);
        } catch (NumberFormatException e) {
            errores.put("monto", "El monto debe ser un número");
            return null;
        }
        if (monto.signum() <= 0) {
            errores.put("monto", "El monto debe ser mayor que 0");
            return null;
        }
        if (monto.stripTrailingZeros().scale() > 2) {
            errores.put("monto", "El monto puede tener como máximo 2 decimales");
            return null;
        }
        if (monto.compareTo(MONTO_MAXIMO) > 0) {
            errores.put("monto", "El monto es demasiado alto");
            return null;
        }
        return monto.setScale(2);
    }

    private LocalDate leerFecha(String texto, Map<String, String> errores) {
        if (texto == null) {
            errores.put("fecha", "La fecha es obligatoria");
            return null;
        }
        // ion-datetime puede mandar la fecha con hora (2026-12-02T10:30:00); solo importa el día
        int separador = texto.indexOf('T');
        String dia = separador >= 0 ? texto.substring(0, separador) : texto;

        LocalDate fecha;
        try {
            fecha = LocalDate.parse(dia);
        } catch (DateTimeParseException e) {
            errores.put("fecha", "La fecha no es válida");
            return null;
        }
        if (fecha.isAfter(LocalDate.now(zona))) {
            errores.put("fecha", "La fecha no puede ser futura");
            return null;
        }
        return fecha;
    }

    /** Quita los espacios de los extremos; un texto vacío cuenta como no enviado. */
    private String limpiar(String texto) {
        if (texto == null) {
            return null;
        }
        String limpio = texto.trim();
        return limpio.isEmpty() ? null : limpio;
    }

    private GastoResponse aRespuesta(Gasto gasto) {
        return new GastoResponse(
                gasto.getId(),
                gasto.getDescripcion(),
                gasto.getMonto(),
                gasto.getCategoria(),
                gasto.getFecha(),
                gasto.getNota(),
                reciboService.url(gasto.getFoto()),
                gasto.getFechaRegistro());
    }
}
