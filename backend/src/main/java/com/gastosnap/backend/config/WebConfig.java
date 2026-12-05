package com.gastosnap.backend.config;

import com.gastosnap.backend.service.ReciboService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Publica la carpeta de los recibos: un archivo guardado como
 * uploads/recibos/abc.jpg se puede ver en http://servidor:8080/uploads/recibos/abc.jpg
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final ReciboService reciboService;

    public WebConfig(ReciboService reciboService) {
        this.reciboService = reciboService;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler(ReciboService.RUTA_PUBLICA + "**")
                .addResourceLocations(reciboService.getCarpeta().toUri().toString());
    }
}
