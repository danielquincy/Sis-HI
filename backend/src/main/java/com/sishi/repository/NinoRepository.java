package com.sishi.repository;

import com.sishi.entity.Nino;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NinoRepository extends JpaRepository<Nino, String> {
}
