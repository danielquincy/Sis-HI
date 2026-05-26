package com.sishi.repository;

import com.sishi.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, String> {
    Optional<Usuario> findByUsuarioIgnoreCase(String usuario);
    Optional<Usuario> findByMaestroId(String maestroId);
}
