package com.sishi.dto;

import java.util.Map;

public class DashboardDto {
    private long totalEncuentros;
    private long totalEstudiantesEnEncuentros;
    private Map<String, Long> porEdad;

    public DashboardDto(long totalEncuentros, long totalEstudiantesEnEncuentros, Map<String, Long> porEdad) {
        this.totalEncuentros = totalEncuentros;
        this.totalEstudiantesEnEncuentros = totalEstudiantesEnEncuentros;
        this.porEdad = porEdad;
    }

    public long getTotalEncuentros() { return totalEncuentros; }
    public long getTotalEstudiantesEnEncuentros() { return totalEstudiantesEnEncuentros; }
    public Map<String, Long> getPorEdad() { return porEdad; }
}
