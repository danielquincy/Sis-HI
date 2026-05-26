package com.sishi.dto;

import java.util.List;

public class AsignacionDto {
    private String maestroId;
    private List<String> salones;

    public String getMaestroId() { return maestroId; }
    public void setMaestroId(String maestroId) { this.maestroId = maestroId; }
    public List<String> getSalones() { return salones; }
    public void setSalones(List<String> salones) { this.salones = salones; }
}
