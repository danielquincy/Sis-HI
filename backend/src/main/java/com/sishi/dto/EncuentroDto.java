package com.sishi.dto;

import java.util.List;

public class EncuentroDto {
    private String id;
    private String maestroId;
    private String maestroNombre;
    private String fecha;
    private String salon;
    private String turno;
    private String creadoPor;
    private List<String> hitosClase;
    private List<EstudianteEncuentroDto> estudiantes;
    private boolean editable;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMaestroId() { return maestroId; }
    public void setMaestroId(String maestroId) { this.maestroId = maestroId; }
    public String getMaestroNombre() { return maestroNombre; }
    public void setMaestroNombre(String maestroNombre) { this.maestroNombre = maestroNombre; }
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    public String getSalon() { return salon; }
    public void setSalon(String salon) { this.salon = salon; }
    public String getTurno() { return turno; }
    public void setTurno(String turno) { this.turno = turno; }
    public String getCreadoPor() { return creadoPor; }
    public void setCreadoPor(String creadoPor) { this.creadoPor = creadoPor; }
    public List<String> getHitosClase() { return hitosClase; }
    public void setHitosClase(List<String> hitosClase) { this.hitosClase = hitosClase; }
    public List<EstudianteEncuentroDto> getEstudiantes() { return estudiantes; }
    public void setEstudiantes(List<EstudianteEncuentroDto> estudiantes) { this.estudiantes = estudiantes; }
    public boolean isEditable() { return editable; }
    public void setEditable(boolean editable) { this.editable = editable; }
}
