package com.sishi.controller;

import com.sishi.entity.Usuario;
import com.sishi.repository.UsuarioRepository;
import com.sishi.util.AuthHelper;
import com.sishi.util.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private void requireCoordinador() {
        if (!Roles.COORDINADOR.equals(AuthHelper.currentUser().getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @GetMapping
    public List<Usuario> list() {
        requireCoordinador();
        return usuarioRepository.findAll();
    }

    @PostMapping
    public Usuario create(@RequestBody Map<String, String> body) {
        requireCoordinador();
        Usuario u = mapUsuario(body, new Usuario());
        if (body.get("password") == null || body.get("password").isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contraseña requerida");
        }
        u.setPasswordHash(passwordEncoder.encode(body.get("password")));
        return usuarioRepository.save(u);
    }

    @PutMapping("/{id}")
    public Usuario update(@PathVariable String id, @RequestBody Map<String, String> body) {
        requireCoordinador();
        Usuario existing = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Usuario u = mapUsuario(body, existing);
        String pwd = body.get("password");
        if (pwd != null && !pwd.isBlank()) {
            u.setPasswordHash(passwordEncoder.encode(pwd));
        }
        return usuarioRepository.save(u);
    }

    private Usuario mapUsuario(Map<String, String> body, Usuario u) {
        u.setUsuario(body.get("usuario"));
        u.setEstado(body.getOrDefault("estado", "activo"));
        u.setCargo(body.get("cargo"));
        String mid = body.get("maestroId");
        u.setMaestroId(mid != null && !mid.isBlank() ? mid : null);
        return u;
    }
}
