package com.sishi.controller;

import com.sishi.dto.MaestroConAccesoDto;
import com.sishi.service.MaestroService;
import com.sishi.util.AuthHelper;
import com.sishi.util.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/maestros")
public class MaestroController {

    private final MaestroService maestroService;

    public MaestroController(MaestroService maestroService) {
        this.maestroService = maestroService;
    }

    private void requireCoordinador() {
        if (!Roles.COORDINADOR.equals(AuthHelper.currentUser().getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @GetMapping
    public List<MaestroConAccesoDto> list() {
        return maestroService.listWithAcceso();
    }

    @PostMapping
    public MaestroConAccesoDto create(@RequestBody MaestroConAccesoDto dto) {
        requireCoordinador();
        dto.setId(null);
        dto.setUsuarioId(null);
        return maestroService.save(dto);
    }

    @PutMapping("/{id}")
    public MaestroConAccesoDto update(@PathVariable String id, @RequestBody MaestroConAccesoDto dto) {
        requireCoordinador();
        dto.setId(id);
        return maestroService.save(dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        requireCoordinador();
        maestroService.delete(id);
    }
}
