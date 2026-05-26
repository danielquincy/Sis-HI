package com.sishi.controller;

import com.sishi.entity.Nino;
import com.sishi.repository.NinoRepository;
import com.sishi.util.AuthHelper;
import com.sishi.util.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/ninos")
public class NinoController {

    private final NinoRepository ninoRepository;

    public NinoController(NinoRepository ninoRepository) {
        this.ninoRepository = ninoRepository;
    }

    private void requireCoordinador() {
        if (!Roles.COORDINADOR.equals(AuthHelper.currentUser().getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @GetMapping
    public List<Nino> list() {
        return ninoRepository.findAll();
    }

    @PostMapping
    public Nino create(@RequestBody Nino nino) {
        requireCoordinador();
        nino.setId(null);
        return ninoRepository.save(nino);
    }

    @PutMapping("/{id}")
    public Nino update(@PathVariable String id, @RequestBody Nino nino) {
        requireCoordinador();
        nino.setId(id);
        return ninoRepository.save(nino);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        requireCoordinador();
        ninoRepository.deleteById(id);
    }
}
