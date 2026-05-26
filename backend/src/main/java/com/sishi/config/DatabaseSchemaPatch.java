package com.sishi.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(0)
public class DatabaseSchemaPatch implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSchemaPatch.class);

    private final JdbcTemplate jdbcTemplate;

    public DatabaseSchemaPatch(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        if (!columnExists("usuarios", "debe_cambiar_password")) {
            log.info("Añadiendo columna usuarios.debe_cambiar_password");
            jdbcTemplate.execute(
                "ALTER TABLE usuarios ADD COLUMN debe_cambiar_password BOOLEAN NOT NULL DEFAULT FALSE");
        }
        // Cuentas demo: nunca exigen cambio de contraseña
        jdbcTemplate.update(
            "UPDATE usuarios SET debe_cambiar_password = FALSE WHERE LOWER(usuario) IN ('coordinador', 'maestro')");
    }

    private boolean columnExists(String table, String column) {
        Integer count = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*) FROM information_schema.columns
            WHERE table_schema = current_schema()
              AND lower(table_name) = lower(?)
              AND lower(column_name) = lower(?)
            """,
            Integer.class,
            table,
            column
        );
        return count != null && count > 0;
    }
}
