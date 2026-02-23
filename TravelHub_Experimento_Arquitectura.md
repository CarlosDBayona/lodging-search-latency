# 🧪 Contexto del Experimento de Arquitectura: TravelHub

## 1. Información General del Experimento

**Título:**\
Latencia en Búsqueda de Hospedajes

**Propósito:**\
Validar que un motor de búsqueda con caché responde en el tiempo
objetivo bajo carga.

**Meta de Calidad (ASR CQ-D-01):**\
El 95% de las peticiones (p95) deben responder en menos de **800 ms**.

**Punto de Sensibilidad:**\
Latencia en consultas de búsqueda por múltiples criterios: - Ciudad -
Fechas - Capacidad - Precio

------------------------------------------------------------------------

## 2. Stack Tecnológico

-   **Framework:** NestJS (Node.js) con TypeScript\
-   **Base de Datos:** PostgreSQL\
-   **ORM:** Prisma\
-   **Caché:** Amazon ElastiCache / Redis 7.0\
-   **Pruebas de Carga:** K6\
-   **Infraestructura Local:** Docker Compose

------------------------------------------------------------------------

## 3. Requerimientos de Implementación

### 🔁 Patrón de Caché

Implementar **Cache-Aside**:

1.  Buscar en caché.
2.  Si hay cache miss → consultar base de datos.
3.  Guardar resultado en caché.
4.  Retornar respuesta.

### ⏳ TTL

Configurar un **Time To Live (TTL) de 5 minutos** para los datos
almacenados en Redis.

### ⚡ Optimización

-   Desnormalizar datos de propiedades en Redis.
-   Evitar múltiples `JOINs` en PostgreSQL.

### 🔌 Conectividad

-   Usar **node-redis**.
-   Comunicación mediante protocolo **RESP**.
-   Latencia objetivo de conexión: **\< 5 ms**.

------------------------------------------------------------------------

## 4. Estructura de Tareas para Copilot

### 🏗 Infraestructura

-   Configurar `docker-compose.yml` con:
    -   PostgreSQL
    -   Redis
    -   Aplicación NestJS

------------------------------------------------------------------------

### 🗄 Modelo y Datos

-   Definir el esquema de Prisma para búsqueda de hoteles.
-   Crear script de seed con **500 hoteles** con datos realistas.

------------------------------------------------------------------------

### 🧠 Lógica de Negocio

Crear endpoint:

GET /search

Implementar lógica:

Buscar en caché\
↓\
Si cache miss\
↓\
Consultar base de datos\
↓\
Guardar en caché (TTL 5 min)\
↓\
Retornar resultado

------------------------------------------------------------------------

### 📊 Validación

-   Crear scripts de carga con **K6**.
-   Medir métricas:
    -   p50
    -   p95
    -   p99

Verificar cumplimiento del objetivo:

p95 \< 800 ms
