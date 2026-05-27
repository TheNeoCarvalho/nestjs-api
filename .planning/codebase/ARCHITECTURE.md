<!-- refreshed: 2026-05-27 -->
# Architecture

**Analysis Date:** 2026-05-27

## System Overview

```text
┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                          │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐ │
│  │  Inbound Adapters    │  │  Outbound Adapters               │ │
│  │  (Controllers,       │  │  (Persistence, Security, etc.)   │ │
│  │   Guards, Filters)   │  │                                  │ │
│  │  `src/infrastructure │  │  `src/infrastructure             │ │
│  │   /adapters/in/`     │  │   /adapters/out/`                │ │
│  └──────────┬───────────┘  └──────────┬───────────────────────┘ │
└─────────────┼──────────────────────────┼─────────────────────────┘
              │                          │
              ▼                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                             │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐ │
│  │  Inbound Ports       │  │  Outbound Ports                  │ │
│  │  (Use Case           │  │  (Repository, Hash, Token        │ │
│  │   Interfaces)        │  │   Interfaces)                    │ │
│  │  `src/application    │  │  `src/application                │ │
│  │   /ports/in/`        │  │   /ports/out/`                   │ │
│  └──────────┬───────────┘  └──────────┬───────────────────────┘ │
│             │                          │                         │
│             ▼                          │                         │
│  ┌─────────────────────────────────────┘                         │
│  │                                                                 │
│  │  Use Case Implementations                                      │
│  │  `src/application/use-cases/`                                   │
│  └──────────────────────────────────────────────────────────────────
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DOMAIN LAYER                               │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐ │
│  │  Domain Models       │  │  Domain Exceptions               │ │
│  │  `src/domain/models/`│  │  `src/domain/exceptions/`        │ │
│  └──────────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| AuthController | HTTP entry point for `/auth/*` routes | `src/infrastructure/adapters/in/web/controllers/auth.controller.ts` |
| RegisterUseCaseImpl | Orchestrates user registration flow | `src/application/use-cases/register.use-case.impl.ts` |
| LoginUseCaseImpl | Orchestrates user login flow | `src/application/use-cases/login.use-case.impl.ts` |
| User | Domain entity representing a user | `src/domain/models/user.model.ts` |
| DomainException | Base class for domain-level errors | `src/domain/exceptions/domain.exception.ts` |
| InMemoryUserRepository | In-memory implementation of user storage | `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts` |
| BcryptHashService | Password hashing using bcrypt | `src/infrastructure/adapters/out/security/bcrypt-hash.service.ts` |
| JwtTokenService | JWT token generation/verification | `src/infrastructure/adapters/out/security/jwt-token.service.ts` |
| JwtAuthGuard | Protects routes via JWT validation | `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts` |
| DomainExceptionFilter | Maps domain exceptions to HTTP status codes | `src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts` |
| AuthModule | NestJS module wiring all auth components | `src/infrastructure/modules/auth.module.ts` |

## Pattern Overview

**Overall:** Hexagonal Architecture (Ports & Adapters) / Clean Architecture

**Key Characteristics:**
- **Dependency Rule**: Dependencies point inward — Infrastructure → Application → Domain. Domain has zero dependencies on any other layer.
- **Port abstractions in Application layer**: Interfaces (ports) are defined in `src/application/ports/` and implemented by adapters in `src/infrastructure/adapters/`.
- **Use Cases orchestrate business logic**: `RegisterUseCaseImpl` and `LoginUseCaseImpl` are plain TypeScript classes (no NestJS decorators) that implement port interfaces and depend on outbound port abstractions only.
- **NestJS as the DI container and HTTP framework**: NestJS modules (`AuthModule`) wire the concrete adapters to the abstract ports via `useClass` and `useFactory` providers.
- **Domain exceptions drive HTTP responses**: `DomainExceptionFilter` catches `DomainException` subclasses and maps them to appropriate HTTP status codes.

## Layers

**Domain Layer:**
- Purpose: Core business entities and domain-specific exceptions
- Location: `src/domain/`
- Contains: `user.model.ts`, `domain.exception.ts`
- Depends on: Nothing
- Used by: Application layer (use cases), Infrastructure layer (adapters)

**Application Layer:**
- Purpose: Business logic use cases and port interfaces (contracts)
- Location: `src/application/`
- Contains: `ports/in/` (use case interfaces & command/response types), `ports/out/` (repository/security abstractions), `use-cases/` (implementations)
- Depends on: Domain layer
- Used by: Infrastructure layer (controllers import ports, adapters implement ports)

**Infrastructure Layer:**
- Purpose: Framework adapters, external integrations, NestJS modules
- Location: `src/infrastructure/`
- Contains: `modules/`, `adapters/in/web/` (controllers, dtos, guards, filters, decorators), `adapters/out/` (persistence, security)
- Depends on: Application layer (implements ports), Domain layer (uses entities/ exceptions)
- Used by: NestJS runtime (entry point `main.ts`)

## Data Flow

### Primary Request Path — User Registration

1. HTTP POST `/auth/register` with JSON body hits `AuthController.register()` (`src/infrastructure/adapters/in/web/controllers/auth.controller.ts:19`)
2. `RegisterDto` is validated by NestJS `ValidationPipe` (class-validator decorators in `src/infrastructure/adapters/in/web/dtos/register.dto.ts`)
3. Controller calls `RegisterUseCase.execute(registerDto)` — uses inbound port abstraction (`src/application/ports/in/register.use-case.ts:13`)
4. `RegisterUseCaseImpl` (`src/application/use-cases/register.use-case.impl.ts:14`) checks for existing user via `UserRepositoryPort.findByEmail()`, hashes password via `HashServicePort.hash()`, creates `User` entity, and persists via `UserRepositoryPort.save()`
5. Response is returned to controller, which strips `passwordHash` before returning

### Primary Request Path — User Login

1. HTTP POST `/auth/login` with JSON body hits `AuthController.login()` (`src/infrastructure/adapters/in/web/controllers/auth.controller.ts:29`)
2. `LoginDto` is validated (`src/infrastructure/adapters/in/web/dtos/login.dto.ts`)
3. Controller calls `LoginUseCase.execute(loginDto)` via inbound port (`src/application/ports/in/login.use-case.ts:13`)
4. `LoginUseCaseImpl` (`src/application/use-cases/login.use-case.impl.ts:14`) finds user by email, compares password hash, generates JWT token, returns `{ accessToken, user }`
5. Controller strips `passwordHash` from the returned user

### Authenticated Request — Get Profile

1. HTTP GET `/auth/me` hits `AuthController.getProfile()` (`src/infrastructure/adapters/in/web/controllers/auth.controller.ts:41`)
2. `JwtAuthGuard` (`src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts:13`) intercepts — extracts Bearer token from `Authorization` header, calls `TokenServicePort.verify()`, loads user via `UserRepositoryPort.findById()`, strips password, attaches to `request.user`
3. Controller returns `request.user` via `@CurrentUser()` decorator (`src/infrastructure/adapters/in/web/decorators/current-user.decorator.ts`)

**State Management:**
- Stateless HTTP requests; authentication state via JWT token
- User storage is in-memory (`InMemoryUserRepository` uses a `Map<string, User>`)
- JWT signing/verification is stateless (uses `@nestjs/jwt` with secret)

## Key Abstractions

**Inbound Ports (Driving Side):**
- Purpose: Define use-case contracts that controllers depend on
- Files: `src/application/ports/in/login.use-case.ts`, `src/application/ports/in/register.use-case.ts`
- Pattern: Abstract classes with single `execute(...)` method returning `Promise`

**Outbound Ports (Driven Side):**
- Purpose: Define interfaces for external services (persistence, hashing, tokens)
- Files: `src/application/ports/out/user-repository.port.ts`, `src/application/ports/out/hash-service.port.ts`, `src/application/ports/out/token-service.port.ts`
- Pattern: Abstract classes with method signatures

**Command/Response Types:**
- Purpose: Typed arguments and return values for use cases
- Location: Co-located with inbound ports in `src/application/ports/in/`
- Examples: `LoginCommand`, `AuthResponse`, `RegisterCommand`

## Entry Points

**HTTP Server (NestJS Bootstrap):**
- Location: `src/main.ts`
- Triggers: `npm run start`, `npm run start:dev`, `npm run start:prod`
- Responsibilities: Creates NestJS application, configures global `ValidationPipe` (whitelist, forbidNonWhitelisted, transform), listens on `PORT` env var or 3000

**Root Module:**
- Location: `src/app.module.ts`
- Responsibilities: Imports `AuthModule`, registers `AppController` and `AppService` for health endpoint

## Architectural Constraints

- **Threading:** Single-threaded Node.js event loop — no worker threads used
- **Global state:** `InMemoryUserRepository` holds a module-level `Map<string, User>` singleton — data is lost on restart
- **Circular imports:** Not detected — the dependency direction is strictly inward
- **Layer isolation:** Application layer use cases (`src/application/use-cases/`) must NOT import from `src/infrastructure/`. Noted exception in `register.use-case.ts` — a stale commented import references `RegisterDto` from infrastructure. The actual implementation correctly uses `RegisterCommand` instead.

## Anti-Patterns

### DTO Leaking into Application Layer (Commented)

**What happens:** `src/application/ports/in/register.use-case.ts:2` contains an import from `src/infrastructure/adapters/in/web/dtos/register.dto` — though it is commented out.
**Why it's wrong:** Creates a dependency from Application to Infrastructure, violating the Dependency Rule.
**Do this instead:** Use a local `RegisterCommand` interface (already defined below in the same file at line 7). The correct command type is already in place.

### In-Memory Store Is Not Production-Ready

**What happens:** `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts` uses an in-memory `Map<string, User>`.
**Why it's wrong:** Data is lost on every restart, not scalable, not persistent.
**Do this instead:** Implement a real database adapter (e.g., TypeORM, Prisma, MongoDB driver) behind the `UserRepositoryPort` interface.

## Error Handling

**Strategy:** Domain-driven exception hierarchy mapped to HTTP responses at the infrastructure boundary.

**Patterns:**
- Domain layer defines `DomainException` base class with typed subclasses (`src/domain/exceptions/domain.exception.ts`)
- `DomainExceptionFilter` (`src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts`) catches all `DomainException` instances and maps:
  - `UserAlreadyExistsException` → HTTP 409 Conflict
  - `InvalidCredentialsException` → HTTP 401 Unauthorized
  - `UserNotFoundException` → HTTP 404 Not Found
  - Other `DomainException` → HTTP 400 Bad Request
- Unhandled errors propagate as NestJS 500 Internal Server Error

## Cross-Cutting Concerns

**Logging:** Not configured — relies on NestJS default logger (console output)
**Validation:** Global `ValidationPipe` (`src/main.ts:9-15`) with `whitelist`, `forbidNonWhitelisted`, `transform` — DTOs use `class-validator` decorators (Portuguese error messages in `login.dto.ts` and `register.dto.ts`)
**Authentication:** JWT bearer token validated by `JwtAuthGuard` (`src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`) using `TokenServicePort.verify()`

---

*Architecture analysis: 2026-05-27*
