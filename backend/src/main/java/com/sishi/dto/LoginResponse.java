package com.sishi.dto;

public class LoginResponse {
    private String token;
    private String usuario;
    private String cargo;
    private String maestroId;
    private boolean debeCambiarPassword;

    public LoginResponse(String token, String usuario, String cargo, String maestroId, boolean debeCambiarPassword) {
        this.token = token;
        this.usuario = usuario;
        this.cargo = cargo;
        this.maestroId = maestroId;
        this.debeCambiarPassword = debeCambiarPassword;
    }

    public String getToken() { return token; }
    public String getUsuario() { return usuario; }
    public String getCargo() { return cargo; }
    public String getMaestroId() { return maestroId; }
    public boolean isDebeCambiarPassword() { return debeCambiarPassword; }
}
