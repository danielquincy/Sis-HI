package com.sishi.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "encuentro_estudiantes")
public class EncuentroEstudiante {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "encuentro_id", nullable = false)
    private Encuentro encuentro;

    /** Identificador compuesto del registro en el encuentro (salón, turno, nombres); no FK al catálogo. */
    @Column(nullable = true, length = 255)
    private String ninoId;

    private String nombre;
    private String apellidos;
    private String padreNombre;
    private String padreApellidos;
    private String telefono;
    private String numeroFicha;

    @Column(length = 2000)
    private String observaciones;

    private boolean presente = true;
    private String llegada;
    private String salida;

    @Column(length = 4000)
    private String hitosJson = "[]";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Encuentro getEncuentro() { return encuentro; }
    public void setEncuentro(Encuentro encuentro) { this.encuentro = encuentro; }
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
    public String getHitosJson() { return hitosJson; }
    public void setHitosJson(String hitosJson) { this.hitosJson = hitosJson; }
}
