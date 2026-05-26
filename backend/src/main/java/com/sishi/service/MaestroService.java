package com.sishi.service;

import com.sishi.dto.MaestroConAccesoDto;
import com.sishi.entity.Maestro;
import com.sishi.entity.Usuario;
import com.sishi.repository.MaestroRepository;
import com.sishi.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class MaestroService {

    private final MaestroRepository maestroRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public MaestroService(MaestroRepository maestroRepository, UsuarioRepository usuarioRepository,
                          PasswordEncoder passwordEncoder) {
        this.maestroRepository = maestroRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<MaestroConAccesoDto> listWithAcceso() {
        List<MaestroConAccesoDto> result = new ArrayList<>();
        for (Maestro m : maestroRepository.findAll()) {
            MaestroConAccesoDto dto = toDto(m);
            usuarioRepository.findByMaestroId(m.getId()).ifPresent(u -> {
                dto.setUsuarioLogin(u.getUsuario());
                dto.setEstado(u.getEstado());
                dto.setUsuarioId(u.getId());
            });
            result.add(dto);
        }
        return result;
    }

    @Transactional
    public MaestroConAccesoDto save(MaestroConAccesoDto dto) {
        Maestro maestro = dto.getId() != null
            ? maestroRepository.findById(dto.getId()).orElse(new Maestro())
            : new Maestro();

        maestro.setNombre(dto.getNombre());
        maestro.setApellido(dto.getApellido());
        maestro.setEdad(dto.getEdad() != null ? dto.getEdad() : 0);
        maestro.setRed(dto.getRed());
        maestro.setCargo(dto.getCargo());
        maestro = maestroRepository.save(maestro);

        if (dto.getUsuarioLogin() == null || dto.getUsuarioLogin().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Usuario de acceso requerido para iniciar sesión en la app");
        }

        Usuario usuario = dto.getUsuarioId() != null
            ? usuarioRepository.findById(dto.getUsuarioId()).orElse(new Usuario())
            : usuarioRepository.findByMaestroId(maestro.getId()).orElse(new Usuario());

        if (usuario.getId() == null) {
            usuarioRepository.findByUsuarioIgnoreCase(dto.getUsuarioLogin()).ifPresent(u -> {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre de usuario ya existe");
            });
        }

        usuario.setUsuario(dto.getUsuarioLogin().trim());
        usuario.setEstado(dto.getEstado() != null ? dto.getEstado() : "activo");
        usuario.setCargo(dto.getCargo());
        usuario.setMaestroId(maestro.getId());

        boolean esNuevoUsuario = usuario.getId() == null;
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
            usuario.setDebeCambiarPassword(dto.isPasswordTemporal());
        } else if (esNuevoUsuario) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Debe asignar una contraseña para el nuevo usuario");
        }

        usuario = usuarioRepository.save(usuario);

        MaestroConAccesoDto result = toDto(maestro);
        result.setUsuarioLogin(usuario.getUsuario());
        result.setEstado(usuario.getEstado());
        result.setUsuarioId(usuario.getId());
        return result;
    }

    @Transactional
    public void delete(String id) {
        if (!maestroRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        usuarioRepository.findByMaestroId(id).ifPresent(u -> usuarioRepository.deleteById(u.getId()));
        maestroRepository.deleteById(id);
    }

    private MaestroConAccesoDto toDto(Maestro m) {
        MaestroConAccesoDto dto = new MaestroConAccesoDto();
        dto.setId(m.getId());
        dto.setNombre(m.getNombre());
        dto.setApellido(m.getApellido());
        dto.setEdad(m.getEdad());
        dto.setRed(m.getRed());
        dto.setCargo(m.getCargo());
        return dto;
    }
}
