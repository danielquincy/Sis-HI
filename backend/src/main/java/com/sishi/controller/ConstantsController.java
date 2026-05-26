package com.sishi.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/constants")
public class ConstantsController {

    @GetMapping
    public Map<String, List<String>> constants() {
        return Map.of(
            "cargos", List.of(
                "Coordinador", "Maestro", "Maestro Apoyo",
                "Grupo Creativo", "Sonidista", "Grupo de Refrigerio"
            ),
            "turnos", List.of("8:00 AM", "11:00 AM", "5:00 PM"),
            "salones", List.of(
                "3 Años", "4 Años", "5 Años", "6 Años", "7 Años",
                "8 Años", "9 Años", "10 Años", "11 Años"
            )
        );
    }
}
