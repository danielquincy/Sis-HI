package com.sishi.repository;

import com.sishi.entity.AsignacionSalon;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AsignacionSalonRepository extends JpaRepository<AsignacionSalon, String> {
    List<AsignacionSalon> findByMaestroId(String maestroId);
    List<AsignacionSalon> findBySalon(String salon);
    void deleteByMaestroId(String maestroId);
    void deleteBySalon(String salon);
}
