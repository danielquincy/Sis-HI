package com.sishi.security;

public class AuthUser {
    private final String id;
    private final String usuario;
    private final String cargo;
    private final String maestroId;
    private final boolean debeCambiarPassword;

    public AuthUser(String id, String usuario, String cargo, String maestroId, boolean debeCambiarPassword) {
        this.id = id;
        this.usuario = usuario;
        this.cargo = cargo;
        this.maestroId = maestroId;
        this.debeCambiarPassword = debeCambiarPassword;
    }

    public String getId() { return id; }
    public String getUsuario() { return usuario; }
    public String getCargo() { return cargo; }
    public String getMaestroId() { return maestroId; }
    public boolean isDebeCambiarPassword() { return debeCambiarPassword; }
}
