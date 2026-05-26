package com.sishi.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "encuentros")
public class Encuentro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String maestroId;

    private String maestroNombre;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private String salon;

    @Column(nullable = false)
    private String turno;

    private String creadoPor;

    @Column(length = 4000)
    private String hitosClaseJson = "[]";

    @OneToMany(mappedBy = "encuentro", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EncuentroEstudiante> estudiantes = new ArrayList<>();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMaestroId() { return maestroId; }
    public void setMaestroId(String maestroId) { this.maestroId = maestroId; }
    public String getMaestroNombre() { return maestroNombre; }
    public void setMaestroNombre(String maestroNombre) { this.maestroNombre = maestroNombre; }
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    public String getSalon() { return salon; }
    public void setSalon(String salon) { this.salon = salon; }
    public String getTurno() { return turno; }
    public void setTurno(String turno) { this.turno = turno; }
    public String getCreadoPor() { return creadoPor; }
    public void setCreadoPor(String creadoPor) { this.creadoPor = creadoPor; }
    public String getHitosClaseJson() { return hitosClaseJson; }
    public void setHitosClaseJson(String hitosClaseJson) { this.hitosClaseJson = hitosClaseJson; }
    public List<EncuentroEstudiante> getEstudiantes() { return estudiantes; }
    public void setEstudiantes(List<EncuentroEstudiante> estudiantes) { this.estudiantes = estudiantes; }
}
