package com.gastosnap.backend.controller;

import com.gastosnap.backend.dto.request.GastoRequest;
import com.gastosnap.backend.dto.response.ApiResponse;
import com.gastosnap.backend.dto.response.GastoResponse;
import com.gastosnap.backend.service.GastoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Endpoints de gastos. Todos exigen el token; el id del usuario no viaja en
 * la petición sino que sale del token, así cada quien solo ve y borra lo suyo.
 */
@RestController
@RequestMapping("/gastos")
public class GastoController {

    private final GastoService gastoService;

    public GastoController(GastoService gastoService) {
        this.gastoService = gastoService;
    }

    @GetMapping
    public ApiResponse<List<GastoResponse>> listar(@AuthenticationPrincipal Long usuarioId) {
        return ApiResponse.ok("Gastos del usuario", gastoService.listar(usuarioId));
    }

    /** Recibe el gasto como multipart/form-data; la fotografía va en el campo "foto". */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<GastoResponse> crear(
            @AuthenticationPrincipal Long usuarioId,
            @ModelAttribute GastoRequest datos,
            @RequestParam(name = "foto", required = false) MultipartFile foto) {
        GastoResponse gasto = gastoService.crear(usuarioId, datos, foto);
        return ApiResponse.ok("Gasto registrado correctamente", gasto);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> eliminar(@AuthenticationPrincipal Long usuarioId,
                                      @PathVariable Long id) {
        gastoService.eliminar(usuarioId, id);
        return ApiResponse.ok("Gasto eliminado correctamente", null);
    }
}
