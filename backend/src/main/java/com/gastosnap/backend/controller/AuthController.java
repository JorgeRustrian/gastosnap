package com.gastosnap.backend.controller;

import com.gastosnap.backend.dto.request.LoginRequest;
import com.gastosnap.backend.dto.request.RegistroRequest;
import com.gastosnap.backend.dto.response.ApiResponse;
import com.gastosnap.backend.dto.response.LoginResponse;
import com.gastosnap.backend.dto.response.UsuarioResponse;
import com.gastosnap.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints públicos: registro e inicio de sesión. */
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UsuarioResponse> registrar(@Valid @RequestBody RegistroRequest datos) {
        return ApiResponse.ok("Usuario registrado correctamente", authService.registrar(datos));
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> iniciarSesion(@Valid @RequestBody LoginRequest datos) {
        return ApiResponse.ok("Inicio de sesión correcto", authService.iniciarSesion(datos));
    }
}
