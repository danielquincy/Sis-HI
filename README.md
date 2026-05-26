# Sis-HI — Hosanna Infantil

Sistema de **asistencias escolares** para la iglesia Hosanna Infantil. Permite registrar encuentros por salón, gestionar maestros, asignar salones y consultar estadísticas según el rol del usuario.

---

## Tabla de contenidos

1. [Descripción general](#descripción-general)
2. [Stack tecnológico](#stack-tecnológico)
3. [Requisitos previos](#requisitos-previos)
4. [Arquitectura](#arquitectura)
5. [Inicio rápido con Docker](#inicio-rápido-con-docker)
6. [Desarrollo local](#desarrollo-local)
7. [Variables de entorno](#variables-de-entorno)
8. [Usuarios de demostración](#usuarios-de-demostración)
9. [Roles y permisos](#roles-y-permisos)
10. [API REST](#api-rest)
11. [Estructura del proyecto](#estructura-del-proyecto)
12. [Documentación adicional](#documentación-adicional)
13. [Solución de problemas](#solución-de-problemas)

---

## Descripción general

Sis-HI es una aplicación **monolítica**: el backend Spring Boot sirve el frontend estático (HTML, CSS y JavaScript) y expone una API REST. Los datos se almacenan en **PostgreSQL**.

Funcionalidades principales:

- Inicio de sesión con token Bearer y cambio obligatorio de contraseña temporal
- Dashboard por rol (coordinador, maestro, maestro apoyo, etc.)
- Gestión de maestros y asignación de salones
- Registro de encuentros y asistencia de niños por día y salón
- Notificaciones integradas en la interfaz (sin diálogos del navegador)

---

## Stack tecnológico

| Capa | Tecnología | Versión / notas |
|------|------------|-----------------|
| **Frontend** | HTML5, JavaScript (vanilla), Tailwind CSS (CDN) | Sin frameworks SPA |
| **Backend** | Java, Spring Boot | Java **17**, Spring Boot **3.2** |
| **Seguridad** | Spring Security | Autenticación por token |
| **Persistencia** | Spring Data JPA, Hibernate | `ddl-auto: update` |
| **Base de datos** | PostgreSQL | **16** (Alpine en Docker) |
| **Contenedores** | Docker, Docker Compose | Imagen multi-stage para la app |
| **Build** | Maven | Empaquetado en JAR ejecutable |

---

## Requisitos previos

### Opción A — Todo con Docker (recomendado para probar o desplegar)

| Herramienta | Versión mínima |
|-------------|----------------|
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) o Docker Engine | 24+ |
| Docker Compose | v2 (incluido en Docker Desktop) |

### Opción B — Desarrollo local (app en máquina, base en Docker)

| Herramienta | Versión mínima |
|-------------|----------------|
| Docker + Docker Compose | Para PostgreSQL |
| JDK | **17** |
| Maven | **3.9+** |
| Git | Opcional |

---

## Arquitectura

### Vista lógica

```mermaid
flowchart TB
    subgraph Cliente
        B[Navegador móvil / escritorio]
    end

    subgraph Servidor["Spring Boot (puerto 8080)"]
        UI[Frontend estático<br/>index.html, app.js]
        API[API REST /api/*]
        SEC[Spring Security]
        SVC[Servicios de negocio]
        JPA[Spring Data JPA]
        UI --> API
        API --> SEC --> SVC --> JPA
    end

    subgraph Datos
        PG[(PostgreSQL)]
    end

    B --> UI
    B --> API
    JPA --> PG
```

### Despliegue con Docker Compose

```mermaid
flowchart LR
    subgraph Host["Máquina host"]
        P["Puerto 8080"]
        Q["Puerto 5432"]
    end

    subgraph Docker
        APP[sis-hi-app<br/>Spring Boot JAR]
        DB[sis-hi-postgres<br/>PostgreSQL 16]
        VOL[(Volumen<br/>sishi-pg-data)]
    end

    P --> APP
    Q --> DB
    APP -->|JDBC| DB
    DB --> VOL
```

### Flujo de autenticación

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant A as API /auth
    participant DB as PostgreSQL

    U->>F: usuario + contraseña
    F->>A: POST /api/auth/login
    A->>DB: validar credenciales
    DB-->>A: usuario
    A-->>F: token + datos sesión
    F->>F: guardar token (localStorage)
    F->>A: peticiones con Bearer token
```

---

## Inicio rápido con Docker

Levanta **PostgreSQL** y la **aplicación** en dos contenedores.

```powershell
# 1. Ir al proyecto
cd c:\Desarrollo\Sis-HI

# 2. Configurar variables (primera vez)
copy .env.example .env

# 3. Construir y arrancar
docker compose up -d --build

# 4. Ver estado
docker compose ps
```

Abrir en el navegador: **http://localhost:8080**

La primera vez, Hibernate crea las tablas y el **DataSeeder** inserta usuarios demo.

### Comandos útiles

| Acción | Comando |
|--------|---------|
| Ver logs de la app | `docker compose logs -f app` |
| Ver logs de la base | `docker compose logs -f postgres` |
| Detener servicios | `docker compose down` |
| Detener y borrar datos | `docker compose down -v` |
| Reconstruir solo la app | `docker compose up -d --build app` |

---

## Desarrollo local

Útil cuando modificas código Java o el frontend y quieres recargar sin reconstruir la imagen.

### 1. Solo la base de datos en Docker

```powershell
cd c:\Desarrollo\Sis-HI
docker compose up -d postgres
```

### 2. Ejecutar Spring Boot en tu PC

```powershell
cd backend

# Variables para conectar a Postgres en localhost
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/sishi"
$env:SPRING_DATASOURCE_USERNAME="sishi"
$env:SPRING_DATASOURCE_PASSWORD="sishi"

mvn spring-boot:run
```

Abrir: **http://localhost:8080**

> **Nota:** No levantes el servicio `app` de Compose si ya usas el puerto 8080 en local (`docker compose up -d postgres` únicamente).

---

## Variables de entorno

Copia `.env.example` a `.env` en la raíz del proyecto.

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `POSTGRES_DB` | Nombre de la base | `sishi` |
| `POSTGRES_USER` | Usuario PostgreSQL | `sishi` |
| `POSTGRES_PASSWORD` | Contraseña PostgreSQL | `sishi` |
| `POSTGRES_PORT` | Puerto expuesto al host | `5432` |
| `APP_PORT` | Puerto HTTP de la aplicación | `8080` |
| `SPRING_DATASOURCE_URL` | JDBC (solo desarrollo local) | `jdbc:postgresql://localhost:5432/sishi` |
| `SPRING_DATASOURCE_USERNAME` | Usuario JDBC (local) | `sishi` |
| `SPRING_DATASOURCE_PASSWORD` | Contraseña JDBC (local) | `sishi` |

En Docker Compose, el servicio `app` recibe automáticamente la URL `jdbc:postgresql://postgres:5432/sishi` (hostname interno `postgres`).

---

## Usuarios de demostración

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| `coordinador` | `coord123` | Coordinador |
| `maestro` | `maestro123` | Maestro |

Estas cuentas **no** exigen cambio de contraseña al primer acceso.

---

## Roles y permisos

| Rol | Acceso principal |
|-----|------------------|
| **Coordinador** | Maestros, asignación de salones, encuentros (lectura), dashboard global |
| **Maestro** | Encuentros y asistencia de sus salones asignados (edición solo el día actual) |
| **Maestro Apoyo** | Igual que maestro en salones asignados |
| **Sonidista / Grupo de Refrigerio** | Dashboard de asistencias (lectura) |

---

## API REST

Prefijo base: **`/api`**

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/auth/login` | Inicio de sesión |
| `POST` | `/auth/cambiar-password` | Cambio de contraseña temporal |
| `GET` | `/auth/me` | Sesión actual |
| `GET/POST/PUT/DELETE` | `/maestros` | CRUD maestros (coordinador) |
| `PUT` | `/asignaciones/salon/{salon}` | Asignar maestro a salón |
| `GET/POST/PUT/DELETE` | `/encuentros` | Encuentros y asistencia |
| `GET` | `/dashboard?fecha=YYYY-MM-DD` | Estadísticas |
| `GET` | `/constants` | Cargos, turnos, salones |

**Autenticación:** cabecera `Authorization: Bearer <token>` en todas las rutas protegidas.

---

## Estructura del proyecto

```
Sis-HI/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/sishi/          # Controladores, servicios, entidades
│       └── resources/
│           ├── application.yml      # Configuración Spring
│           └── static/              # Frontend (HTML, JS, CSS, img)
├── docker-compose.yml               # PostgreSQL + aplicación
├── Dockerfile                       # Build multi-stage de la app
├── .env.example                     # Plantilla de variables
├── README.md                        # Este archivo
└── MANUAL.md                        # Manual de instrucciones detallado
```

---

## Documentación adicional

Para pasos detallados, mantenimiento, respaldos y resolución de incidencias, consulta:

**[MANUAL.md](./MANUAL.md)** — Manual de instrucciones operativas.

---

## Solución de problemas

| Síntoma | Posible causa | Qué hacer |
|---------|---------------|-----------|
| `Connection refused` a PostgreSQL | La base no está levantada | `docker compose up -d postgres` y esperar healthcheck |
| Puerto 8080 en uso | App local y contenedor `app` a la vez | Detener uno: `docker compose stop app` o no usar `mvn` |
| Puerto 5432 en uso | Otro PostgreSQL en el host | Cambiar `POSTGRES_PORT` en `.env` (ej. `5433`) |
| Tablas vacías tras migrar desde H2 | Base nueva en Postgres | Normal: se ejecuta el seeder demo en BD vacía |
| Cambios en código no se ven en Docker | Imagen antigua | `docker compose up -d --build app` |

---

## Licencia y contacto

Proyecto interno **Hosanna Infantil**. Para dudas operativas, revisar primero [MANUAL.md](./MANUAL.md).
