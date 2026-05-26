package com.sishi.dto;

import java.util.List;

public class EstudianteEncuentroDto {
    private String id;
    private String ninoId;
    private String nombre;
    private String apellidos;
    private String padreNombre;
    private String padreApellidos;
    private String telefono;
    private String numeroFicha;
    private String observaciones;
    private boolean presente;
    private String llegada;
    private String salida;
    private List<String> hitos;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNinoId() { return ninoId; }
    public void setNinoId(String ninoId) { this.ninoId = ninoId; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }
    public String getPadreNombre() { return padreNombre; }
    public void setPadreNombre(String padreNombre) { this.padreNombre = padreNombre; }
    public String getPadreApellidos() { return padreApellidos; }
    public void setPadreApellidos(String padreApellidos) { this.padreApellidos = padreApellidos; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    public String getNumeroFicha() { return numeroFicha; }
    public void setNumeroFicha(String numeroFicha) { this.numeroFicha = numeroFicha; }
    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }
    public boolean isPresente() { return presente; }
    public void setPresente(boolean presente) { this.presente = presente; }
    public String getLlegada() { return llegada; }
    public void setLlegada(String llegada) { this.llegada = llegada; }
    public String getSalida() { return salida; }
    public void setSalida(String salida) { this.salida = salida; }
    public List<String> getHitos() { return hitos; }
    public void setHitos(List<String> hitos) { this.hitos = hitos; }
}
