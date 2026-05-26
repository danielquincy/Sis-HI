package com.sishi.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "asignaciones_salon")
public class AsignacionSalon {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String maestroId;

    @Column(nullable = false)
    private String salon;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMaestroId() { return maestroId; }
    public void setMaestroId(String maestroId) { this.maestroId = maestroId; }
    public String getSalon() { return salon; }
    public void setSalon(String salon) { this.salon = salon; }
}
