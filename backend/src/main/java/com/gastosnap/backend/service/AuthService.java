package com.gastosnap.backend.service;

import com.gastosnap.backend.dto.request.LoginRequest;
import com.gastosnap.backend.dto.request.RegistroRequest;
import com.gastosnap.backend.dto.response.LoginResponse;
import com.gastosnap.backend.dto.response.UsuarioResponse;
import com.gastosnap.backend.entity.Usuario;
import com.gastosnap.backend.exception.ApiException;
import com.gastosnap.backend.repository.UsuarioRepository;
import com.gastosnap.backend.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/** Lógica del registro y del inicio de sesión. */
@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UsuarioResponse registrar(RegistroRequest datos) {
        String correo = normalizar(datos.correo());
        if (usuarioRepository.existsByCorreo(correo)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }

        Usuario usuario = new Usuario();
        usuario.setNombre(datos.nombre().trim());
        usuario.setCorreo(correo);
        usuario.setPassword(passwordEncoder.encode(datos.password()));
        usuario.setFechaCreacion(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));

        usuarioRepository.save(usuario);
        return UsuarioResponse.de(usuario);
    }

    @Transactional(readOnly = true)
    public LoginResponse iniciarSesion(LoginRequest datos) {
        // El mismo mensaje para correo inexistente y contraseña incorrecta,
        // así no se revela qué correos están registrados.
        Usuario usuario = usuarioRepository.findByCorreo(normalizar(datos.correo())).orElse(null);
        boolean claveCorrecta = usuario != null
                && passwordEncoder.matches(datos.password(), usuario.getPassword());
        if (!claveCorrecta) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }

        return new LoginResponse(jwtService.generarToken(usuario), UsuarioResponse.de(usuario));
    }

    private String normalizar(String correo) {
        return correo.trim().toLowerCase();
    }
}
