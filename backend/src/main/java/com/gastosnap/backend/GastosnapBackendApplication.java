package com.gastosnap.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

// Se excluye el usuario de prueba que Spring Security crea por defecto:
// aquí los usuarios salen de la tabla usuarios y se identifican con el token.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class GastosnapBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(GastosnapBackendApplication.class, args);
    }
}
