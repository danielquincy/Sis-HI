package com.sishi.controller;

import com.sishi.dto.AsignacionDto;
import com.sishi.entity.AsignacionSalon;
import com.sishi.repository.AsignacionSalonRepository;
import com.sishi.util.AuthHelper;
import com.sishi.util.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/asignaciones")
public class AsignacionController {

    private final AsignacionSalonRepository asignacionSalonRepository;

    public AsignacionController(AsignacionSalonRepository asignacionSalonRepository) {
        this.asignacionSalonRepository = asignacionSalonRepository;
    }

    @GetMapping
    public List<AsignacionDto> list() {
        return asignacionSalonRepository.findAll().stream()
            .collect(Collectors.groupingBy(AsignacionSalon::getMaestroId))
            .entrySet().stream()
            .map(e -> {
                AsignacionDto dto = new AsignacionDto();
                dto.setMaestroId(e.getKey());
                dto.setSalones(e.getValue().stream().map(AsignacionSalon::getSalon).collect(Collectors.toList()));
                return dto;
            })
            .collect(Collectors.toList());
    }

    @PutMapping("/{maestroId}")
    @Transactional
    public AsignacionDto save(@PathVariable String maestroId, @RequestBody AsignacionDto dto) {
        if (!Roles.COORDINADOR.equals(AuthHelper.currentUser().getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        asignacionSalonRepository.deleteByMaestroId(maestroId);
        if (dto.getSalones() != null) {
            for (String salon : dto.getSalones()) {
                AsignacionSalon a = new AsignacionSalon();
                a.setMaestroId(maestroId);
                a.setSalon(salon);
                asignacionSalonRepository.save(a);
            }
        }
        AsignacionDto result = new AsignacionDto();
        result.setMaestroId(maestroId);
        result.setSalones(dto.getSalones() != null ? dto.getSalones() : List.of());
        return result;
    }

    @PutMapping("/salon/{salon}")
    @Transactional
    public Map<String, String> assignSalon(@PathVariable String salon, @RequestBody Map<String, String> body) {
        if (!Roles.COORDINADOR.equals(AuthHelper.currentUser().getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        String salonDecoded = URLDecoder.decode(salon, StandardCharsets.UTF_8);
        String maestroId = body.get("maestroId");

        asignacionSalonRepository.deleteBySalon(salonDecoded);

        if (maestroId != null && !maestroId.isBlank()) {
            AsignacionSalon a = new AsignacionSalon();
            a.setMaestroId(maestroId);
            a.setSalon(salonDecoded);
            asignacionSalonRepository.save(a);
        }

        return Map.of("salon", salonDecoded, "maestroId", maestroId != null ? maestroId : "");
    }
}
