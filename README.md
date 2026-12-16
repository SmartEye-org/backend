# SmartEyes Backend

Core API server, real-time WebSocket gateway, and AI inference orchestrator for the **SmartEyes** residential surveillance and anomaly detection system. Built with **NestJS 11**, **TypeScript**, **PostgreSQL + TypeORM**, **Socket.IO**, **gRPC**, structured in **Pure Clean Architecture**, and managed with **Bun**.

## Overview

- **Multi-Tenant Isolation**: All building-owned resources (`cameras`, `floors`, `residents`, `detections`, `violations`, `statistics`) are strictly scoped by `building_id`.
- **RBAC Security**: Global `JwtAuthGuard` and `RolesGuard` with 5 roles (`super_admin`, `admin`, `supervisor`, `security`, `viewer`) and `@Public()` opt-out for login/health endpoints.
- **Real-Time AI Pipeline**: Calls `ai-service` via gRPC (`localhost:50051`) with automatic HTTP fallback, matches 512-dim ArcFace resident embeddings, creates violations, and broadcasts live frames/alerts via Socket.IO.
- **Pure Clean Architecture**: Framework-free `domain/` and `application/` layers decoupled from TypeORM, NestJS, gRPC, FFmpeg, and Socket.IO via ports, adapters, and explicit mappers.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Framework | NestJS 11, TypeScript 5.7 |
| Package Manager | Bun (`1.3+`) |
| Database | PostgreSQL 14+, TypeORM 0.3 |
| Auth & Security | Passport JWT, `bcrypt`, `class-validator` |
| Real-time & RPC | Socket.IO, `@grpc/grpc-js`, `@grpc/proto-loader` |
| API Docs & Testing | OpenAPI / Swagger (`/api/docs`), Jest, Supertest, ESLint |

## Prerequisites

- **Bun 1.3+** (`curl -fsSL https://bun.sh/install | bash`)
- **PostgreSQL 14+** running on port `5432`
- **FFmpeg** installed (for RTSP camera frame capture)
- **AI Service** running on ports `8000` and `50051` (see [../ai-service/README.md](../ai-service/README.md))

## Quick Start

```bash
cd backend

# 1. Install dependencies
bun install

# 2. Configure environment
cp .env.example .env

# 3. Seed demo building, accounts, floors, and cameras
bun run seed

# 4. Start development server (http://localhost:3001/api/v1)
bun run start:dev
```

Swagger UI is available at `http://localhost:3001/api/docs`.

## Configuration

Create `.env` in `backend/`:

```env
NODE_ENV=development
PORT=3001

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=smart_residential

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# AI Service
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_GRPC_URL=localhost:50051
AI_SERVICE_TIMEOUT=30000
USE_GRPC=true

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Available Scripts

```bash
bun run start:dev       # Start NestJS in watch mode
bun run build           # Compile production build to dist/main.js
bun run start:prod      # Run compiled production server (node dist/main)
bun run lint            # Run ESLint with auto-fix
bun run format          # Format code with Prettier
bun run test            # Run all Jest unit & DI wiring test suites
bun run test:cov        # Run tests with coverage report
bun run test:e2e        # Run end-to-end tests
bun run seed            # Seed demo building, users, floors, and cameras
```

## Architecture (Pure Clean Architecture)

Dependencies strictly point inward: **`presentation` -> `application` -> `domain`** and **`infrastructure` -> `application` -> `domain`**. Neither `src/domain/` nor `src/application/` imports NestJS, TypeORM, or any external I/O library.

```text
backend/
├── proto/
│   └── detection_service.proto     # Shared gRPC contract (must stay in sync with ai-service/proto/)
├── scripts/
│   ├── seed-users.ts               # Standalone user/building seeder
│   └── seed-demo-data.ts           # Standalone cameras/residents seeder
├── src/
│   ├── domain/                     # Pure TypeScript — zero framework/ORM imports
│   │   ├── entities/               # Domain models & enums (User, Building, Floor, Resident, Camera, Detection, Violation, NgsiLd, TrackingRoute)
│   │   ├── errors/                 # DomainError, NotFoundError, ConflictError, UnauthorizedError, ForbiddenError, ValidationError
│   │   ├── repositories/           # Repository port interfaces + DI Symbol tokens
│   │   └── utils/                  # tenant.util, pagination.util, vector.util (512-dim cosine similarity), violation-mapper.util
│   │
│   ├── application/                # Pure TypeScript — depends ONLY on domain/
│   │   ├── ports/                  # Driven ports (IPasswordHasher, ITokenService, IAiInferenceGateway, IRealtimeEventsGateway, IStreamManager)
│   │   └── use-cases/              # Single-responsibility use cases with execute()
│   │       ├── auth/               # Login, Register, GetProfile, ValidateUser
│   │       ├── buildings/          # Create, List, Get, Update, Delete
│   │       ├── cameras/            # CRUD + StartStream, StopStream, GetStreamStatus, ListActiveStreams
│   │       ├── detections/         # ProcessImageDetection, GetRecentDetections, GetRecentEvents
│   │       ├── floors/             # Create, List, Get, Update, Delete
│   │       ├── health/             # GetHealth
│   │       ├── residents/          # CRUD + EnrollResidentFace, MatchResidentFace
│   │       ├── statistics/         # GetDashboardStats
│   │       ├── violations/         # Create, List, Get, Acknowledge, Resolve, Delete, GetViolationStats
│   │       ├── users/              # GetUser
│   │       ├── ngsi-lds/           # ManageNgsiLds
│   │       └── tracking-routes/    # ManageTrackingRoutes
│   │
│   ├── infrastructure/             # Concrete framework & external I/O adapters
│   │   ├── ai/                     # GrpcDetectionClient + AiInferenceAdapter (gRPC with HTTP fallback)
│   │   ├── config/                 # configuration.ts
│   │   ├── database/
│   │   │   ├── entities/           # TypeORM @Entity() schemas (*.orm-entity.ts)
│   │   │   ├── mappers/            # Static OrmEntity <-> DomainEntity mappers (strips password hashes by default)
│   │   │   └── repositories/       # 8 TypeOrm*Repository implementations
│   │   ├── di/                     # NestJS composition root modules + di-wiring.spec.ts
│   │   ├── security/               # BcryptPasswordHasherAdapter, JwtTokenAdapter, JwtStrategy
│   │   ├── streaming/              # FfmpegStreamManager (RTSP/HTTP/FILE capture)
│   │   └── websocket/              # EventsGateway implementing IRealtimeEventsGateway
│   │
│   ├── presentation/http/          # HTTP delivery layer (depends ONLY on application/ & domain/)
│   │   ├── controllers/            # 12 NestJS controllers injecting use cases directly
│   │   ├── decorators/             # @Public(), @Roles(), @CurrentUser()
│   │   ├── dto/                    # class-validator & Swagger DTOs
│   │   ├── filters/                # HttpExceptionFilter mapping DomainError -> HTTP status codes
│   │   ├── guards/                 # JwtAuthGuard, RolesGuard
│   │   └── interceptors/           # ResponseInterceptor
│   │
│   ├── app.module.ts               # Root NestJS composition module
│   ├── main.ts                     # Bootstrap (prefix /api/v1, ValidationPipe, Swagger, CORS)
│   └── seed.ts                     # Primary demo data seeder
├── test/                           # E2E tests
├── bun.lock                        # Bun lockfile
└── package.json
```

## Main API Endpoints (`/api/v1`)

| Prefix | Highlights |
| --- | --- |
| `/`, `/health` | Public liveness & detailed health endpoints |
| `/auth` | `POST /login`, `POST /register` (Admin+), `GET /profile`, `POST /logout` |
| `/buildings` | CRUD with `SUPER_ADMIN` / `ADMIN` RBAC and tenant checks |
| `/floors` | Floorplan CRUD scoped by `buildingId` |
| `/cameras` | CRUD + `:id/start-stream`, `:id/stop-stream`, `:id/stream-status`, `active-streams/list` |
| `/residents` | CRUD + `POST /:id/enroll-face` (validates 512-dim ArcFace embedding) |
| `/detections` | `POST /process` (multipart image), `GET /`, `GET /events` (paginated) |
| `/violations` | CRUD + `GET /stats`, `PATCH /:id/acknowledge`, `PATCH /:id/resolve` |
| `/statistics` | `GET /dashboard` (today's detections, active cameras, violations, active tracks) |

## Socket.IO Events

- **Client -> Server**: `subscribe_camera`, `unsubscribe_camera`, `ping`
- **Server -> Client**: `frame_update`, `stream_status`, `camera_status_change`, `detection`, `violation`, `camera_status`, `stats_update`

## gRPC Proto Sync

`backend/proto/detection_service.proto` and `ai-service/proto/detection_service.proto` must remain identical. Never renumber existing protobuf fields; after edits, regenerate Python stubs in `ai-service/` via `./regen-proto.sh`.
