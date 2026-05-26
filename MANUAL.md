# Manual de instrucciones — Sis-HI

Manual operativo para instalar, ejecutar y mantener el **Sistema de Asistencias Hosanna Infantil (Sis-HI)**.

---

## Índice

1. [Antes de empezar](#1-antes-de-empezar)
2. [Instalación con Docker (producción / pruebas)](#2-instalación-con-docker-producción--pruebas)
3. [Instalación para desarrollo](#3-instalación-para-desarrollo)
4. [Uso de la aplicación](#4-uso-de-la-aplicación)
5. [Administración de contenedores](#5-administración-de-contenedores)
6. [Respaldo y restauración de la base de datos](#6-respaldo-y-restauración-de-la-base-de-datos)
7. [Actualización de la aplicación](#7-actualización-de-la-aplicación)
8. [Seguridad](#8-seguridad)
9. [Preguntas frecuentes](#9-preguntas-frecuentes)

---

## 1. Antes de empezar

### 1.1 Qué necesitas

- **Windows 10/11**, macOS o Linux con Docker instalado.
- Conexión a internet la primera vez (descarga de imágenes).
- Navegador actualizado (Chrome, Edge, Firefox o Safari).

### 1.2 Verificar Docker

Abre PowerShell o terminal y ejecuta:

```powershell
docker --version
docker compose version
```

Debes ver versiones de Docker y Compose v2 sin errores.

### 1.3 Obtener el proyecto

Clona o copia la carpeta del proyecto, por ejemplo:

```
c:\Desarrollo\Sis-HI
```

---

## 2. Instalación con Docker (producción / pruebas)

Este modo levanta **dos contenedores**:

| Contenedor | Nombre | Función |
|------------|--------|---------|
| `sis-hi-postgres` | PostgreSQL 16 | Base de datos persistente |
| `sis-hi-app` | Spring Boot | API + interfaz web |

### 2.1 Pasos de instalación

**Paso 1 — Ir al directorio del proyecto**

```powershell
cd c:\Desarrollo\Sis-HI
```

**Paso 2 — Crear archivo de configuración**

```powershell
copy .env.example .env
```

Abre `.env` con un editor de texto. Por defecto puedes dejar los valores; en producción **cambia las contraseñas**.

**Paso 3 — Construir e iniciar**

```powershell
docker compose up -d --build
```

- La primera ejecución puede tardar varios minutos (descarga de imágenes y compilación Maven dentro de Docker).
- `--build` fuerza la construcción de la imagen de la aplicación.

**Paso 4 — Comprobar que todo está en ejecución**

```powershell
docker compose ps
```

Debes ver `postgres` y `app` con estado **running** (o **healthy** en postgres).

**Paso 5 — Abrir la aplicación**

En el navegador:

```
http://localhost:8080
```

**Paso 6 — Iniciar sesión**

| Usuario | Contraseña |
|---------|------------|
| coordinador | coord123 |
| maestro | maestro123 |

### 2.2 Diagrama del arranque

```mermaid
sequenceDiagram
    participant U as Usuario
    participant DC as Docker Compose
    participant PG as postgres
    participant APP as app

    U->>DC: docker compose up -d --build
    DC->>PG: iniciar contenedor
    PG->>PG: healthcheck pg_isready
    DC->>APP: iniciar (depends_on healthy)
    APP->>PG: conectar JDBC
    APP->>APP: Hibernate ddl-auto + DataSeeder
    U->>APP: http://localhost:8080
```

### 2.3 Detener el sistema

```powershell
docker compose down
```

Los datos de PostgreSQL **se conservan** en el volumen `sishi-pg-data`.

Para detener y **eliminar todos los datos**:

```powershell
docker compose down -v
```

---

## 3. Instalación para desarrollo

Usa este flujo si vas a modificar código Java o archivos en `static/`.

### 3.1 Requisitos adicionales

- JDK 17 instalado (`java -version`)
- Maven 3.9+ (`mvn -version`)

### 3.2 Pasos

**1. Levantar solo PostgreSQL**

```powershell
cd c:\Desarrollo\Sis-HI
docker compose up -d postgres
```

**2. Configurar variables en PowerShell**

```powershell
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/sishi"
$env:SPRING_DATASOURCE_USERNAME="sishi"
$env:SPRING_DATASOURCE_PASSWORD="sishi"
```

**3. Ejecutar la aplicación**

```powershell
cd backend
mvn spring-boot:run
```

**4. Acceder**

```
http://localhost:8080
```

### 3.3 Reglas importantes en desarrollo

- **No** ejecutes `docker compose up -d` con el servicio `app` si ya tienes `mvn spring-boot:run` en el puerto 8080.
- Si cambias el frontend (`static/`), un refresco del navegador basta con `mvn spring-boot:run`.
- Si cambias dependencias en `pom.xml`, reinicia Maven.

---

## 4. Uso de la aplicación

### 4.1 Pantalla de inicio de sesión

1. Ingresa usuario y contraseña.
2. Si el usuario fue creado con **contraseña temporal**, el sistema pedirá cambiarla antes de continuar.

### 4.2 Coordinador

- **Dashboard:** totales de niños; filtro por fecha y por salón.
- **Maestros:** listado, agregar, editar y eliminar (con notificación de éxito en pantalla).
- **Salones:** seleccionar salón y asignar maestro responsable.
- **Encuentros:** consulta por fecha (solo lectura).

### 4.3 Maestro y Maestro Apoyo

- **Dashboard:** información del salón asignado (día actual).
- **Encuentros:** crear y editar encuentros **solo el día de hoy** en salones asignados.
- Registrar niños, asistencia, hitos y observaciones en el encuentro.

### 4.4 Notificaciones

Al guardar, modificar o eliminar registros aparece un **mensaje tipo toast** en la parte superior (no se usan ventanas del navegador).

### 4.5 Cerrar sesión

Pulsa **Salir** en la barra superior. El token se elimina del almacenamiento local del navegador.

---

## 5. Administración de contenedores

### 5.1 Ver logs

```powershell
# Aplicación
docker compose logs -f app

# Base de datos
docker compose logs -f postgres

# Últimas 100 líneas
docker compose logs --tail=100 app
```

### 5.2 Reiniciar un servicio

```powershell
docker compose restart app
docker compose restart postgres
```

### 5.3 Entrar al contenedor de PostgreSQL

```powershell
docker exec -it sis-hi-postgres psql -U sishi -d sishi
```

Comandos útiles dentro de `psql`:

```sql
\dt          -- listar tablas
\q           -- salir
```

### 5.4 Ver uso de recursos

```powershell
docker stats sis-hi-app sis-hi-postgres
```

---

## 6. Respaldo y restauración de la base de datos

### 6.1 Crear respaldo

```powershell
docker exec sis-hi-postgres pg_dump -U sishi sishi > respaldo_sishi_%date:~-4,4%%date:~-7,2%%date:~-10,2%.sql
```

En PowerShell moderno también puedes usar:

```powershell
docker exec sis-hi-postgres pg_dump -U sishi sishi | Out-File -Encoding utf8 respaldo_sishi.sql
```

### 6.2 Restaurar respaldo

Con la base detenida o en mantenimiento:

```powershell
Get-Content respaldo_sishi.sql | docker exec -i sis-hi-postgres psql -U sishi -d sishi
```

> Antes de restaurar en producción, haz una copia del volumen o un dump adicional.

---

## 7. Actualización de la aplicación

Cuando recibas una nueva versión del código:

```powershell
cd c:\Desarrollo\Sis-HI
git pull
docker compose up -d --build
```

Esto reconstruye la imagen `sis-hi-app` y reinicia el contenedor. La base de datos en el volumen **no se borra** salvo que uses `docker compose down -v`.

---

## 8. Seguridad

### 8.1 Recomendaciones en producción

1. Cambia `POSTGRES_PASSWORD` y credenciales en `.env`.
2. No subas el archivo `.env` al repositorio (está en `.gitignore`).
3. Usa HTTPS delante de la aplicación (proxy inverso: Nginx, Traefik, etc.).
4. Restringe el puerto `5432` si no necesitas acceso externo a PostgreSQL (quita el mapeo `ports` en `docker-compose.yml` o usa firewall).

### 8.2 Contraseñas de usuarios

- El coordinador puede crear maestros con **contraseña temporal**; el usuario debe cambiarla al primer acceso.
- Las contraseñas se almacenan con hash (Spring Security `PasswordEncoder`).

---

## 9. Preguntas frecuentes

### ¿Puedo usar solo Docker para la base y correr la app en mi PC?

Sí. Es el modo desarrollo descrito en la [sección 3](#3-instalación-para-desarrollo).

### ¿Dónde se guardan los datos?

En el volumen Docker `sishi-pg-data`, gestionado por el contenedor `sis-hi-postgres`.

### La app no arranca y dice "Connection refused"

1. Comprueba que postgres está healthy: `docker compose ps`
2. Espera 30 segundos tras el primer `up` y reinicia la app: `docker compose restart app`

### ¿Cómo cambio el puerto de la web?

En `.env` define `APP_PORT=9090` y ejecuta `docker compose up -d`. Accede a `http://localhost:9090`.

### ¿Migré desde H2 y no veo mis datos?

H2 y PostgreSQL son bases distintas. Debes exportar/importar manualmente o volver a cargar datos. Con base vacía, el sistema inserta usuarios demo automáticamente.

### ¿Cómo desinstalar todo?

```powershell
docker compose down -v
docker rmi sis-hi-app:latest
```

---

## Referencia rápida de comandos

| Objetivo | Comando |
|----------|---------|
| Iniciar todo | `docker compose up -d --build` |
| Solo base de datos | `docker compose up -d postgres` |
| Ver estado | `docker compose ps` |
| Logs app | `docker compose logs -f app` |
| Detener | `docker compose down` |
| Borrar datos | `docker compose down -v` |
| App local | `cd backend` → `mvn spring-boot:run` |

---

*Manual Sis-HI — Hosanna Infantil*
