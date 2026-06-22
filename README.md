# MaintainIQ — Facilities Maintenance Management System

MaintainIQ is a full-stack facilities maintenance management system that helps organizations track, schedule, and manage maintenance work orders, assets, and teams.

## Tech Stack

| Layer     | Technology                                      |
| --------- | ----------------------------------------------- |
| Backend   | Java 17, Spring Boot 3, Spring Security, JPA    |
| Database  | PostgreSQL 15+ with Flyway migrations           |
| Frontend  | React 18, Vite, TypeScript, Tailwind CSS        |
| Auth      | JWT (jjwt) with Bearer token                    |
| API Docs  | SpringDoc OpenAPI (Swagger UI)                  |
| Build     | Gradle (Kotlin DSL) / npm                       |

## Prerequisites

- **Java 17** (Eclipse Temurin or any OpenJDK distribution)
- **Node.js 18+** and npm
- **PostgreSQL 15+**
- **Docker & Docker Compose** (optional — for containerised setup)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd maintainiq
```

### 2. Backend

```bash
cd backend
cp ../. env.example .env          # copy root env template
# Edit .env — set DB_HOST, DB_PORT, DB_NAME, DB_USERNAME, DB_PASSWORD, JWT_SECRET
./gradlew bootRun
```

The backend starts on **http://localhost:8080**.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server starts on **http://localhost:3000** and proxies `/api` requests to the backend.

### 4. Docker (all services at once)

```bash
docker-compose up --build
```

This starts PostgreSQL, the backend, and the frontend together. No local Java or Node installation required.

| Service  | URL                          |
| -------- | ---------------------------- |
| Frontend | http://localhost:3000         |
| Backend  | http://localhost:8080         |
| Database | localhost:5432               |

## Default Credentials

| Username | Password   |
| -------- | ---------- |
| admin    | admin123   |

> **Note:** Change the default credentials and JWT secret before deploying to any non-local environment.

## API Documentation

Once the backend is running, interactive API docs are available at:

- **Swagger UI:** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI JSON:** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

## Project Structure

```
maintainiq/
├── backend/                # Spring Boot API (Java 17, Gradle)
│   ├── src/
│   ├── build.gradle.kts
│   ├── Dockerfile
│   └── settings.gradle.kts
├── frontend/               # React SPA (Vite, TypeScript, Tailwind)
│   ├── src/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── docker-compose.yml      # Multi-service Docker setup
├── .env.example            # Environment variable template
├── .gitignore
└── README.md
```

## Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable               | Description                              | Default                          |
| ---------------------- | ---------------------------------------- | -------------------------------- |
| `DB_HOST`              | PostgreSQL host                          | `localhost`                      |
| `DB_PORT`              | PostgreSQL port                          | `5432`                           |
| `DB_NAME`              | Database name                            | `maintainiq`                     |
| `DB_USERNAME`          | Database user                            | `postgres`                       |
| `DB_PASSWORD`          | Database password                        | `postgres`                       |
| `JWT_SECRET`           | Signing key for JWT tokens (≥ 32 chars)  | *(set in .env)*                  |
| `JWT_EXPIRATION`       | Token lifetime in milliseconds           | `86400000` (24 h)               |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origin(s)               | `http://localhost:3000`          |
| `VITE_API_URL`         | Backend base URL used by the frontend    | `http://localhost:8080/api/v1`   |

## License

This project is **private and proprietary**. All rights reserved.
