package com.sishi.controller;

import com.sishi.dto.EncuentroDto;
import com.sishi.service.EncuentroService;
import com.sishi.util.AuthHelper;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/encuentros")
public class EncuentroController {

    private final EncuentroService encuentroService;

    public EncuentroController(EncuentroService encuentroService) {
        this.encuentroService = encuentroService;
    }

    @GetMapping
    public List<EncuentroDto> list(@RequestParam(required = false) String fecha) {
        LocalDate dia = (fecha != null && !fecha.isBlank())
            ? LocalDate.parse(fecha)
            : LocalDate.now();
        return encuentroService.listForUser(AuthHelper.currentUser(), dia);
    }

    @GetMapping("/{id}")
    public EncuentroDto get(@PathVariable String id) {
        return encuentroService.getById(id, AuthHelper.currentUser());
    }

    @PostMapping
    public EncuentroDto create(@RequestBody EncuentroDto dto) {
        dto.setId(null);
        return encuentroService.save(dto, AuthHelper.currentUser());
    }

    @PutMapping("/{id}")
    public EncuentroDto update(@PathVariable String id, @RequestBody EncuentroDto dto) {
        dto.setId(id);
        return encuentroService.save(dto, AuthHelper.currentUser());
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        encuentroService.delete(id, AuthHelper.currentUser());
    }
}
