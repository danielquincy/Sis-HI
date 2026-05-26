package com.sishi.util;

import java.util.Locale;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Identificador de registro de asistencia en un encuentro (no es el catálogo global de niños).
 * Combina salón, turno, nombres y apellidos del niño en ese encuentro.
 */
public final class RegistroNinoIdUtil {

    private RegistroNinoIdUtil() {}

    public static String build(String salon, String turno, String nombre, String apellidos) {
        return Stream.of(salon, turno, nombre, apellidos)
            .map(RegistroNinoIdUtil::slug)
            .filter(s -> !s.isEmpty())
            .collect(Collectors.joining("_"));
    }

    public static String resolve(String salon, String turno, String nombre, String apellidos) {
        String built = build(salon, turno, nombre, apellidos);
        if (built.isEmpty()) {
            throw new IllegalArgumentException("No se pudo generar identificador de registro");
        }
        return built;
    }

    private static String slug(String value) {
        if (value == null) return "";
        String n = value.trim().toLowerCase(Locale.ROOT);
        if (n.isEmpty()) return "";
        return n.replaceAll("[^a-z0-9]+", "-").replaceAll("(^-+)|(-+$)", "");
    }
}
