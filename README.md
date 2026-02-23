# TravelHub - Experimento de Latencia en Búsqueda

Implementación del experimento de arquitectura para validar p95 < 800 ms en `/search` usando **NestJS + Prisma + PostgreSQL + Redis (cache-aside) + K6**.

## Requisitos

- Docker y Docker Compose
- (Opcional) Node.js 20+ para ejecución local sin contenedores
- K6 instalado localmente para pruebas de carga

## Levantar infraestructura completa

```bash
docker compose up --build
```

Servicios:
- API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Endpoint de búsqueda

```http
GET /search?city=Madrid&checkIn=2026-03-01&checkOut=2026-03-10&capacity=2&maxPrice=150
```

Lógica implementada:
1. Busca en Redis por llave canónica de filtros
2. Si hay miss, consulta PostgreSQL vía Prisma
3. Guarda resultado desnormalizado en Redis (TTL 300s)
4. Retorna respuesta con `source: "cache" | "db"`

## Ejecutar carga con K6

```bash
k6 run k6/search-load.js
```

Métricas objetivo:
- p50 < 400 ms
- p95 < 800 ms
- p99 < 1200 ms

## Ejecución local (sin Docker)

1. Copiar variables:
```bash
cp .env.example .env
```
2. Instalar dependencias:
```bash
npm install
```
3. Generar cliente Prisma y migrar:
```bash
npx prisma generate
npx prisma migrate dev --name init
```
4. Seed:
```bash
npm run seed
```
5. Iniciar API:
```bash
npm run start:dev
```
