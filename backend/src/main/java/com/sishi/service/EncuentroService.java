package com.sishi.service;

import com.sishi.dto.EncuentroDto;
import com.sishi.dto.EstudianteEncuentroDto;
import com.sishi.entity.*;
import com.sishi.repository.AsignacionSalonRepository;
import com.sishi.repository.EncuentroRepository;
import com.sishi.repository.MaestroRepository;
import com.sishi.security.AuthUser;
import com.sishi.util.AuthHelper;
import com.sishi.util.RegistroNinoIdUtil;
import com.sishi.util.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EncuentroService {

    private final EncuentroRepository encuentroRepository;
    private final MaestroRepository maestroRepository;
    private final AsignacionSalonRepository asignacionSalonRepository;

    public EncuentroService(EncuentroRepository encuentroRepository, MaestroRepository maestroRepository,
                            AsignacionSalonRepository asignacionSalonRepository) {
        this.encuentroRepository = encuentroRepository;
        this.maestroRepository = maestroRepository;
        this.asignacionSalonRepository = asignacionSalonRepository;
    }

    public List<EncuentroDto> listForUser(AuthUser user, LocalDate fecha) {
        List<Encuentro> all = encuentroRepository.findAllWithEstudiantes().stream()
            .filter(e -> fecha.equals(e.getFecha()))
            .collect(Collectors.toList());
        if (Roles.COORDINADOR.equals(user.getCargo())) {
            return all.stream()
                .sorted(Comparator.comparing(Encuentro::getFecha).reversed())
                .map(e -> toDto(e, user))
                .collect(Collectors.toList());
        }
        if (AuthHelper.isSoloDashboardAsistencia(user) || !AuthHelper.canManageEncuentros(user)) {
            return List.of();
        }
        return all.stream()
            .filter(e -> puedeGestionarEncuentro(e, user))
            .sorted(Comparator.comparing(Encuentro::getFecha).reversed())
            .map(e -> toDto(e, user))
            .collect(Collectors.toList());
    }

    public EncuentroDto getById(String id, AuthUser user) {
        Encuentro e = encuentroRepository.findByIdWithEstudiantes(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        assertCanView(e, user);
        return toDto(e, user);
    }

    @Transactional
    public EncuentroDto save(EncuentroDto dto, AuthUser user) {
        if (Roles.COORDINADOR.equals(user.getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "El coordinador no puede crear ni editar encuentros");
        }
        if (!AuthHelper.canManageEncuentros(user)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        boolean esActualizacion = dto.getId() != null;
        validateSalon(dto.getSalon(), dto.getMaestroId(), user, esActualizacion);
        validateUnicoPorSalonYFecha(dto, user);

        Encuentro encuentro = dto.getId() != null
            ? encuentroRepository.findByIdWithEstudiantes(dto.getId()).orElse(new Encuentro())
            : new Encuentro();

        if (dto.getId() != null && encuentro.getId() != null && !puedeGestionarEncuentro(encuentro, user)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "No tiene permiso para editar este encuentro");
        }

        LocalDate fecha = LocalDate.parse(dto.getFecha());
        assertEditableFecha(fecha, encuentro.getId() != null ? encuentro : null);

        Maestro maestro = maestroRepository.findById(dto.getMaestroId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maestro no encontrado"));

        encuentro.setMaestroId(maestro.getId());
        encuentro.setMaestroNombre(maestro.getNombre() + " " + maestro.getApellido());
        encuentro.setFecha(fecha);
        encuentro.setSalon(dto.getSalon());
        encuentro.setTurno(dto.getTurno());
        if (encuentro.getCreadoPor() == null) {
            encuentro.setCreadoPor(user.getUsuario());
        }
        encuentro.setHitosClaseJson(JsonUtil.toJson(dto.getHitosClase()));

        encuentro.getEstudiantes().clear();
        if (dto.getEstudiantes() != null) {
            for (EstudianteEncuentroDto est : dto.getEstudiantes()) {
                EncuentroEstudiante ee = new EncuentroEstudiante();
                ee.setEncuentro(encuentro);
                ee.setNinoId(RegistroNinoIdUtil.resolve(
                    dto.getSalon(), dto.getTurno(), est.getNombre(), est.getApellidos()));
                ee.setNombre(est.getNombre());
                ee.setApellidos(est.getApellidos());
                ee.setPadreNombre(est.getPadreNombre());
                ee.setPadreApellidos(est.getPadreApellidos());
                ee.setTelefono(est.getTelefono());
                ee.setNumeroFicha(est.getNumeroFicha());
                ee.setObservaciones(est.getObservaciones());
                ee.setPresente(est.isPresente());
                ee.setLlegada(est.getLlegada());
                ee.setSalida(est.getSalida());
                ee.setHitosJson(JsonUtil.toJson(est.getHitos()));
                encuentro.getEstudiantes().add(ee);
            }
        }

        return toDto(encuentroRepository.save(encuentro), user);
    }

    @Transactional
    public void delete(String id, AuthUser user) {
        Encuentro e = encuentroRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (Roles.COORDINADOR.equals(user.getCargo())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "El coordinador no puede eliminar encuentros");
        }
        if (!puedeGestionarEncuentro(e, user)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "No tiene permiso para eliminar este encuentro");
        }
        assertEditableFecha(e.getFecha(), e);
        encuentroRepository.deleteById(id);
    }

    private void assertEditableFecha(LocalDate fecha, Encuentro existing) {
        LocalDate hoy = LocalDate.now();
        if (!hoy.equals(fecha)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Solo puede registrar o editar encuentros del día actual");
        }
        if (existing != null && existing.getFecha() != null && !hoy.equals(existing.getFecha())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "No puede modificar encuentros de fechas anteriores");
        }
    }

    private void validateUnicoPorSalonYFecha(EncuentroDto dto, AuthUser user) {
        LocalDate fecha = LocalDate.parse(dto.getFecha());
        String salon = normalizeSalon(dto.getSalon());
        boolean exists = dto.getId() != null
            ? encuentroRepository.existsBySalonAndFechaAndIdNot(salon, fecha, dto.getId())
            : encuentroRepository.existsBySalonAndFecha(salon, fecha);
        if (exists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Ya existe un encuentro para este salón en la fecha seleccionada");
        }
    }

    private void assertCanView(Encuentro e, AuthUser user) {
        if (Roles.COORDINADOR.equals(user.getCargo())) {
            return;
        }
        if (AuthHelper.canManageEncuentros(user) && puedeGestionarEncuentro(e, user)) {
            return;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    /** Maestro y Maestro Apoyo: encuentros de sus salones asignados (mismo día). */
    private boolean puedeGestionarEncuentro(Encuentro e, AuthUser user) {
        if (!AuthHelper.canManageEncuentros(user)) {
            return false;
        }
        if (user.getMaestroId() == null) {
            return user.getUsuario().equals(e.getCreadoPor());
        }
        List<String> salonesAsignados = getSalonesAsignados(user.getMaestroId());
        if (!salonesAsignados.isEmpty() && salonesAsignados.contains(normalizeSalon(e.getSalon()))) {
            return true;
        }
        return user.getUsuario().equals(e.getCreadoPor())
            || user.getMaestroId().equals(e.getMaestroId());
    }

    private List<String> getSalonesAsignados(String maestroId) {
        return asignacionSalonRepository.findByMaestroId(maestroId).stream()
            .map(a -> normalizeSalon(a.getSalon()))
            .collect(Collectors.toList());
    }

    private void validateSalon(String salon, String maestroId, AuthUser user, boolean esActualizacion) {
        if (user.getMaestroId() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sin maestro vinculado");
        }
        if (maestroId == null || maestroId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maestro requerido");
        }
        if (!esActualizacion && !user.getMaestroId().equals(maestroId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puede registrar encuentros de otro maestro");
        }
        String salonNorm = normalizeSalon(salon);
        if (salonNorm.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Salón requerido");
        }
        List<AsignacionSalon> asignaciones = asignacionSalonRepository.findByMaestroId(user.getMaestroId());
        if (asignaciones.isEmpty()) {
            return;
        }
        boolean ok = asignaciones.stream()
            .anyMatch(a -> salonNorm.equals(normalizeSalon(a.getSalon())));
        if (!ok) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Salón no asignado a este maestro");
        }
    }

    private static String normalizeSalon(String salon) {
        return salon == null ? "" : salon.trim();
    }

    private EncuentroDto toDto(Encuentro e, AuthUser user) {
        EncuentroDto dto = new EncuentroDto();
        boolean editable = AuthHelper.canManageEncuentros(user)
            && !Roles.COORDINADOR.equals(user.getCargo())
            && LocalDate.now().equals(e.getFecha())
            && puedeGestionarEncuentro(e, user);
        dto.setEditable(editable);
        dto.setId(e.getId());
        dto.setMaestroId(e.getMaestroId());
        dto.setMaestroNombre(e.getMaestroNombre());
        dto.setFecha(e.getFecha().toString());
        dto.setSalon(e.getSalon());
        dto.setTurno(e.getTurno());
        dto.setCreadoPor(e.getCreadoPor());
        dto.setHitosClase(JsonUtil.fromJson(e.getHitosClaseJson()));
        List<EstudianteEncuentroDto> ests = new ArrayList<>();
        for (EncuentroEstudiante ee : e.getEstudiantes()) {
            EstudianteEncuentroDto ed = new EstudianteEncuentroDto();
            ed.setId(ee.getId());
            ed.setNinoId(ee.getNinoId());
            ed.setNombre(ee.getNombre());
            ed.setApellidos(ee.getApellidos());
            ed.setPadreNombre(ee.getPadreNombre());
            ed.setPadreApellidos(ee.getPadreApellidos());
            ed.setTelefono(ee.getTelefono());
            ed.setNumeroFicha(ee.getNumeroFicha());
            ed.setObservaciones(ee.getObservaciones());
            ed.setPresente(ee.isPresente());
            ed.setLlegada(ee.getLlegada());
            ed.setSalida(ee.getSalida());
            ed.setHitos(JsonUtil.fromJson(ee.getHitosJson()));
            ests.add(ed);
        }
        dto.setEstudiantes(ests);
        return dto;
    }
}
