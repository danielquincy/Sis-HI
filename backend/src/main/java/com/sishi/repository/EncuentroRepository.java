package com.sishi.repository;

import com.sishi.entity.Encuentro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EncuentroRepository extends JpaRepository<Encuentro, String> {

    @Query("SELECT DISTINCT e FROM Encuentro e LEFT JOIN FETCH e.estudiantes ORDER BY e.fecha DESC")
    List<Encuentro> findAllWithEstudiantes();

    @Query("SELECT e FROM Encuentro e LEFT JOIN FETCH e.estudiantes WHERE e.id = :id")
    Optional<Encuentro> findByIdWithEstudiantes(String id);

    boolean existsBySalonAndFecha(String salon, LocalDate fecha);

    boolean existsBySalonAndFechaAndIdNot(String salon, LocalDate fecha, String id);
}
