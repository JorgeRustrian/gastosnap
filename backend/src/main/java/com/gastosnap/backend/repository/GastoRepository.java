package com.gastosnap.backend.repository;

import com.gastosnap.backend.entity.Gasto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GastoRepository extends JpaRepository<Gasto, Long> {

    /** Gastos de un usuario, del más reciente al más antiguo. */
    List<Gasto> findByUsuarioIdOrderByFechaDescIdDesc(Long usuarioId);

    /** Busca el gasto solo si pertenece a ese usuario. */
    Optional<Gasto> findByIdAndUsuarioId(Long id, Long usuarioId);
}
