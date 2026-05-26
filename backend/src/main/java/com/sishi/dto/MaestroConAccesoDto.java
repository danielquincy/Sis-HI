package com.sishi.dto;

public class MaestroConAccesoDto {
    private String id;
    private String nombre;
    private String apellido;
    private Integer edad;
    private String red;
    private String cargo;
    private String usuarioLogin;
    private String password;
    private boolean passwordTemporal;
    private String estado;
    private String usuarioId;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getApellido() { return apellido; }
    public void setApellido(String apellido) { this.apellido = apellido; }
    public Integer getEdad() { return edad; }
    public void setEdad(Integer edad) { this.edad = edad; }
    public String getRed() { return red; }
    public void setRed(String red) { this.red = red; }
    public String getCargo() { return cargo; }
    public void setCargo(String cargo) { this.cargo = cargo; }
    public String getUsuarioLogin() { return usuarioLogin; }
    public void setUsuarioLogin(String usuarioLogin) { this.usuarioLogin = usuarioLogin; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public boolean isPasswordTemporal() { return passwordTemporal; }
    public void setPasswordTemporal(boolean passwordTemporal) { this.passwordTemporal = passwordTemporal; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getUsuarioId() { return usuarioId; }
    public void setUsuarioId(String usuarioId) { this.usuarioId = usuarioId; }
}
