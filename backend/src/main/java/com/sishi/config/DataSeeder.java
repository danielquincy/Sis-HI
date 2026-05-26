package com.sishi.config;

import com.sishi.entity.*;
import com.sishi.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@Order(1)
public class DataSeeder implements CommandLineRunner {

    private final MaestroRepository maestroRepository;
    private final NinoRepository ninoRepository;
    private final UsuarioRepository usuarioRepository;
    private final AsignacionSalonRepository asignacionSalonRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(MaestroRepository maestroRepository, NinoRepository ninoRepository,
                      UsuarioRepository usuarioRepository, AsignacionSalonRepository asignacionSalonRepository,
                      PasswordEncoder passwordEncoder) {
        this.maestroRepository = maestroRepository;
        this.ninoRepository = ninoRepository;
        this.usuarioRepository = usuarioRepository;
        this.asignacionSalonRepository = asignacionSalonRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) return;

        Maestro coord = new Maestro();
        coord.setNombre("Carlos");
        coord.setApellido("Rodríguez");
        coord.setEdad(35);
        coord.setRed("Red Principal");
        coord.setCargo("Coordinador");
        coord = maestroRepository.save(coord);

        Maestro prof = new Maestro();
        prof.setNombre("María");
        prof.setApellido("Gómez");
        prof.setEdad(28);
        prof.setRed("Red Norte");
        prof.setCargo("Maestro");
        prof = maestroRepository.save(prof);

        Nino n1 = new Nino();
        n1.setNombre("Ana");
        n1.setApellidos("García López");
        n1.setEdad(5);
        n1.setPadreNombre("Juan");
        n1.setPadreApellido("García");
        n1.setTelefono("555-0101");
        ninoRepository.save(n1);

        Nino n2 = new Nino();
        n2.setNombre("Luis");
        n2.setApellidos("Martínez");
        n2.setEdad(7);
        n2.setPadreNombre("Pedro");
        n2.setPadreApellido("Martínez");
        n2.setTelefono("555-0102");
        n2.setObservaciones("Alergia a maní");
        ninoRepository.save(n2);

        Usuario uCoord = new Usuario();
        uCoord.setUsuario("coordinador");
        uCoord.setPasswordHash(passwordEncoder.encode("coord123"));
        uCoord.setEstado("activo");
        uCoord.setCargo("Coordinador");
        uCoord.setMaestroId(coord.getId());
        uCoord.setDebeCambiarPassword(false);
        usuarioRepository.save(uCoord);

        Usuario uProf = new Usuario();
        uProf.setUsuario("maestro");
        uProf.setPasswordHash(passwordEncoder.encode("maestro123"));
        uProf.setEstado("activo");
        uProf.setCargo("Maestro");
        uProf.setMaestroId(prof.getId());
        uProf.setDebeCambiarPassword(false);
        usuarioRepository.save(uProf);

        for (String salon : List.of("5 Años", "6 Años")) {
            AsignacionSalon a = new AsignacionSalon();
            a.setMaestroId(prof.getId());
            a.setSalon(salon);
            asignacionSalonRepository.save(a);
        }
    }
}
