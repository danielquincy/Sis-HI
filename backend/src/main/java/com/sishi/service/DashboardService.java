package com.sishi.service;

import com.sishi.dto.DashboardDto;
import com.sishi.entity.AsignacionSalon;
import com.sishi.entity.Encuentro;
import com.sishi.repository.AsignacionSalonRepository;
import com.sishi.repository.EncuentroRepository;
import com.sishi.security.AuthUser;
import com.sishi.util.AuthHelper;
import com.sishi.util.Roles;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    public static final List<String> SALONES = List.of(
        "3 Años", "4 Años", "5 Años", "6 Años", "7 Años",
        "8 Años", "9 Años", "10 Años", "11 Años"
    );

    private final EncuentroRepository encuentroRepository;
    private final AsignacionSalonRepository asignacionSalonRepository;

    public DashboardService(EncuentroRepository encuentroRepository,
                            AsignacionSalonRepository asignacionSalonRepository) {
        this.encuentroRepository = encuentroRepository;
        this.asignacionSalonRepository = asignacionSalonRepository;
    }

    public DashboardDto stats(AuthUser user, LocalDate fecha) {
        List<Encuentro> encuentros = encuentroRepository.findAllWithEstudiantes().stream()
            .filter(e -> fecha.equals(e.getFecha()))
            .collect(Collectors.toList());

        if (AuthHelper.canViewDashboardGlobal(user)) {
            return buildStats(encuentros, SALONES);
        }

        if (AuthHelper.canManageEncuentros(user) && user.getMaestroId() != null) {
            List<String> salonesAsignados = asignacionSalonRepository.findByMaestroId(user.getMaestroId()).stream()
                .map(AsignacionSalon::getSalon)
                .collect(Collectors.toList());
            List<String> salonesVista = salonesAsignados.isEmpty() ? SALONES : salonesAsignados;

            List<Encuentro> propios = encuentros.stream()
                .filter(e -> user.getUsuario().equals(e.getCreadoPor()))
                .collect(Collectors.toList());

            return buildStats(propios, salonesVista);
        }

        return buildStats(List.of(), SALONES);
    }

    private DashboardDto buildStats(List<Encuentro> encuentros, List<String> salonesVista) {
        Map<String, Long> porEdad = new LinkedHashMap<>();
        for (String s : salonesVista) {
            porEdad.put(s, 0L);
        }

        long totalEst = 0;
        for (Encuentro e : encuentros) {
            int count = e.getEstudiantes().size();
            totalEst += count;
            if (porEdad.containsKey(e.getSalon())) {
                porEdad.merge(e.getSalon(), (long) count, Long::sum);
            }
        }
        return new DashboardDto(encuentros.size(), totalEst, porEdad);
    }
}
