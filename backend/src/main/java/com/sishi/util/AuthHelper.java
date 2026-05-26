package com.sishi.util;

import com.sishi.security.AuthUser;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class AuthHelper {

    private AuthHelper() {}

    public static AuthUser currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthUser user) {
            return user;
        }
        throw new IllegalStateException("No autenticado");
    }

    public static boolean isCoordinador(AuthUser user) {
        return Roles.COORDINADOR.equals(user.getCargo());
    }

    /** Maestro y Maestro Apoyo: mismos permisos operativos. */
    public static boolean canManageEncuentros(AuthUser user) {
        return Roles.MAESTRO.equals(user.getCargo())
            || Roles.MAESTRO_APOYO.equals(user.getCargo());
    }

    public static boolean canViewEncuentros(AuthUser user) {
        return isCoordinador(user) || canManageEncuentros(user);
    }

    /** Sonidista y Grupo de Refrigerio: solo dashboard de asistencias. */
    public static boolean isSoloDashboardAsistencia(AuthUser user) {
        return Roles.SONIDISTA.equals(user.getCargo())
            || Roles.GRUPO_REFRIGERIO.equals(user.getCargo());
    }

    /** Vista global de asistencia por fecha (todos los salones). */
    public static boolean canViewDashboardGlobal(AuthUser user) {
        return isCoordinador(user) || isSoloDashboardAsistencia(user);
    }
}
