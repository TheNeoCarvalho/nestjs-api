# Codebase Structure

**Analysis Date:** 2026-05-27

## Directory Layout

```
nestjs-auth-hexagonal/
├── .agent/                       # Agent workspace configuration
├── .claude/                      # Claude AI configuration
├── .github/
│   ├── skills/                   # GSD skills (workstreams, workspace, verify, etc.)
│   ├── gsd-file-manifest.json
│   └── gsd-install-state.json
├── .opencode/                    # OpenCode configuration
├── .planning/
│   └── codebase/                 # Codebase mapping documents (ARCHITECTURE.md, STRUCTURE.md, etc.)
├── dist/                         # Compiled JS output (gitignored)
├── node_modules/                 # Dependencies (gitignored)
├── src/                          # Application source code
│   ├── main.ts                   # Application bootstrap entry point
│   ├── app.module.ts             # Root NestJS module
│   ├── app.controller.ts         # Health check controller (GET /)
│   ├── app.controller.spec.ts    # Unit test for AppController
│   ├── app.service.ts            # Health check service
│   ├── domain/                   # Domain layer — entities and exceptions
│   │   ├── models/
│   │   │   └── user.model.ts     # User domain entity
│   │   └── exceptions/
│   │       └── domain.exception.ts  # Base + typed domain exceptions
│   ├── application/              # Application layer — ports and use cases
│   │   ├── ports/
│   │   │   ├── in/               # Inbound port interfaces (use-case contracts)
│   │   │   │   ├── login.use-case.ts
│   │   │   │   └── register.use-case.ts
│   │   │   └── out/              # Outbound port interfaces (driven-side contracts)
│   │   │       ├── hash-service.port.ts
│   │   │       ├── token-service.port.ts
│   │   │       └── user-repository.port.ts
│   │   └── use-cases/            # Use case implementations
│   │       ├── login.use-case.impl.ts
│   │       ├── login.use-case.impl.spec.ts
│   │       ├── register.use-case.impl.ts
│   │       └── register.use-case.impl.spec.ts
│   └── infrastructure/           # Infrastructure layer — adapters and modules
│       ├── modules/
│       │   └── auth.module.ts    # Auth NestJS module (wiring)
│       └── adapters/
│           ├── in/
│           │   └── web/          # HTTP inbound adapters
│           │       ├── controllers/
│           │       │   └── auth.controller.ts    # Auth REST endpoints
│           │       ├── dtos/
│           │       │   ├── login.dto.ts          # Login request DTO
│           │       │   └── register.dto.ts       # Register request DTO
│           │       ├── guards/
│           │       │   └── jwt-auth.guard.ts     # JWT protection guard
│           │       ├── filters/
│           │       │   └── domain-exception.filter.ts  # Domain → HTTP mapper
│           │       └── decorators/
│           │           └── current-user.decorator.ts   # @CurrentUser param decorator
│           └── out/
│               ├── persistence/
│               │   └── in-memory-user.repository.ts   # In-memory user store
│               └── security/
│                   ├── bcrypt-hash.service.ts          # Bcrypt password hashing
│                   └── jwt-token.service.ts            # JWT sign/verify
├── test/
│   ├── app.e2e-spec.ts           # E2E test for health endpoint
│   └── jest-e2e.json             # E2E Jest configuration
├── package.json
├── nest-cli.json                 # NestJS CLI configuration
├── tsconfig.json                 # TypeScript configuration
├── tsconfig.build.json           # Build-specific TS config
├── eslint.config.mjs             # ESLint flat config (TypeScript + Prettier)
└── .prettierrc                   # Prettier config (singleQuote, trailingComma: all)
```

## Directory Purposes

**`src/domain/`:**
- Purpose: Pure domain logic — entities and exceptions with zero framework dependencies
- Contains: TypeScript classes and error types
- Key files: `src/domain/models/user.model.ts`, `src/domain/exceptions/domain.exception.ts`

**`src/application/ports/`:**
- Purpose: Abstract contracts defining the application boundaries (inbound use cases, outbound services)
- Contains: Abstract classes and TypeScript interfaces (command/response types)
- Key files:
  - `src/application/ports/in/login.use-case.ts` — defines `LoginCommand`, `AuthResponse`, `LoginUseCase` abstract class
  - `src/application/ports/in/register.use-case.ts` — defines `RegisterCommand`, `RegisterUseCase` abstract class
  - `src/application/ports/out/user-repository.port.ts` — `UserRepositoryPort` abstract class
  - `src/application/ports/out/hash-service.port.ts` — `HashServicePort` abstract class
  - `src/application/ports/out/token-service.port.ts` — `TokenServicePort` abstract class, `TokenPayload` interface

**`src/application/use-cases/`:**
- Purpose: Concrete implementations of use case ports — contains the business logic
- Contains: Plain TypeScript classes (no NestJS decorators) and co-located `*.spec.ts` unit tests
- Key files: `src/application/use-cases/register.use-case.impl.ts`, `src/application/use-cases/login.use-case.impl.ts`

**`src/infrastructure/adapters/in/web/`:**
- Purpose: HTTP-driven inbound adapters — the "driving side" that receives external requests
- Contains: NestJS controllers, DTOs (with class-validator decorators), guards, exception filters, custom decorators
- Key files: `auth.controller.ts`, `login.dto.ts`, `register.dto.ts`, `jwt-auth.guard.ts`, `domain-exception.filter.ts`, `current-user.decorator.ts`

**`src/infrastructure/adapters/out/`:**
- Purpose: Driven-side adapters — implementations of application port interfaces
- Contains:
  - `persistence/` — `InMemoryUserRepository` (implements `UserRepositoryPort`)
  - `security/` — `BcryptHashService` (implements `HashServicePort`), `JwtTokenService` (implements `TokenServicePort`)

**`src/infrastructure/modules/`:**
- Purpose: NestJS module definitions that wire port abstractions to adapter implementations
- Contains: `auth.module.ts` — registers all providers, controllers, and exports for the auth feature

**`test/`:**
- Purpose: End-to-end test configuration and specs
- Contains: `app.e2e-spec.ts`, `jest-e2e.json`

## Key File Locations

**Entry Points:**
- `src/main.ts`: Application bootstrap — creates NestJS app, registers global `ValidationPipe`, listens on `PORT` (default 3000)
- `src/app.module.ts`: Root NestJS module — imports `AuthModule`, registers `AppController` + `AppService`

**Configuration:**
- `nest-cli.json`: NestJS CLI settings (source root: `src`, deleteOutDir on build)
- `tsconfig.json`: TypeScript config — `ES2023` target, decorators enabled, `strictNullChecks`, `nodenext` module resolution
- `tsconfig.build.json`: Extends `tsconfig.json`, excludes `node_modules`, `test`, `dist`, `*.spec.ts`
- `eslint.config.mjs`: ESLint flat config — TypeScript strict, Prettier integration, `no-explicit-any` disabled
- `.prettierrc`: `singleQuote: true`, `trailingComma: "all"`
- `package.json`: Jest config inline — `src/` rootDir, `*.spec.ts` test regex, `ts-jest` transform

**Core Logic:**
- `src/domain/models/user.model.ts`: `User` entity — immutable properties via `readonly`, static factory `User.create()`
- `src/application/use-cases/register.use-case.impl.ts`: Registration orchestration — duplicate check, hash, save
- `src/application/use-cases/login.use-case.impl.ts`: Login orchestration — lookup, verify password, generate token
- `src/infrastructure/adapters/in/web/controllers/auth.controller.ts`: REST endpoints — `POST /auth/register`, `POST /auth/login`, `GET /auth/me`

**Testing:**
- `src/application/use-cases/register.use-case.impl.spec.ts`: Unit test for registration use case
- `src/application/use-cases/login.use-case.impl.spec.ts`: Unit test for login use case
- `src/app.controller.spec.ts`: Unit test for health controller
- `test/app.e2e-spec.ts`: E2E test for health endpoint (GET /)

## Naming Conventions

**Files:**
- `kebab-case` for all source files: `auth.module.ts`, `login.use-case.ts`, `user-repository.port.ts`, `jwt-auth.guard.ts`
- `kebab-case` for test files: `login.use-case.impl.spec.ts`, `app.e2e-spec.ts`
- Suffix patterns:
  - `.use-case.ts` — inbound port/contract
  - `.use-case.impl.ts` — use case implementation
  - `.port.ts` — outbound port/contract
  - `.service.ts` — NestJS service (infrastructure implementation)
  - `.guard.ts` — NestJS guard
  - `.filter.ts` — NestJS exception filter
  - `.decorator.ts` — NestJS custom parameter decorator
  - `.dto.ts` — Data Transfer Object (request validation)
  - `.model.ts` — Domain entity/model
  - `.exception.ts` — Domain exception
  - `.module.ts` — NestJS module

**Directories:**
- `kebab-case` for all directories: `use-cases/`, `in-memory-user.repository.ts` within `persistence/`
- Semantic grouping within layers:
  - `ports/in/` — incoming port interfaces
  - `ports/out/` — outgoing port interfaces
  - `adapters/in/` — driving adapters
  - `adapters/out/` — driven adapters

**Classes (PascalCase):**
- Domain entities: `User` (`src/domain/models/user.model.ts`)
- Use case implementations: `RegisterUseCaseImpl`, `LoginUseCaseImpl` (suffix `Impl`)
- Port abstract classes: `LoginUseCase`, `RegisterUseCase`, `UserRepositoryPort`, `HashServicePort`, `TokenServicePort`
- Infrastructure services: `BcryptHashService`, `JwtTokenService`, `InMemoryUserRepository`
- NestJS artifacts: `AuthController`, `AuthModule`, `JwtAuthGuard`, `DomainExceptionFilter`

**Interfaces:**
- Named with Pascal prefix for command/response DTO types: `LoginCommand`, `AuthResponse`, `RegisterCommand`, `TokenPayload`
- No `I` prefix convention

**Functions/Variables:**
- `camelCase` for all functions, methods, and variables
- Examples: `execute()`, `findByEmail()`, `extractTokenFromHeader()`, `hash()`, `compare()`, `signAsync()`

## Where to Add New Code

**New Feature (e.g., "Forgot Password"):**
- Primary ports: Add `forgot-password.use-case.ts` under `src/application/ports/in/` with command type and abstract class
- Use case: Add `forgot-password.use-case.impl.ts` under `src/application/use-cases/` implementing the port
- Tests: Add `forgot-password.use-case.impl.spec.ts` co-located with the implementation
- Controller: Add endpoint to `src/infrastructure/adapters/in/web/controllers/auth.controller.ts` (or new controller file)
- DTO: Add request DTO under `src/infrastructure/adapters/in/web/dtos/`
- Module wiring: Add providers in `src/infrastructure/modules/auth.module.ts`

**New Adapter Type (e.g., PostgreSQL Repository):**
- Create `src/infrastructure/adapters/out/persistence/postgres-user.repository.ts` implementing `UserRepositoryPort`
- Add as a provider in `src/infrastructure/modules/auth.module.ts` (swap `useClass` or add behind a feature flag)

**New Domain Entity:**
- Add under `src/domain/models/` as a plain TypeScript class

**New Domain Exception:**
- Add as a subclass of `DomainException` in `src/domain/exceptions/domain.exception.ts`
- Add mapping case in `src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts`

**Utilities/Shared Helpers:**
- A `src/shared/` or `src/common/` directory does not yet exist. If created, use `src/common/` with `kebab-case` file names.

## Special Directories

**`dist/`:**
- Purpose: Compiled JavaScript output from `nest build`
- Generated: Yes (by `tsc` / NestJS builder)
- Committed: No (gitignored)

**`node_modules/`:**
- Purpose: npm package dependencies
- Generated: Yes (by `npm install`)
- Committed: No (gitignored)

**`test/`:**
- Purpose: E2E test specs and configuration
- Generated: No (hand-written)
- Committed: Yes

---

*Structure analysis: 2026-05-27*
