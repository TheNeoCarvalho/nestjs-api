# External Integrations

**Analysis Date:** 2026-05-27

## APIs & External Services

**Authentication / Token:**
- **JWT (self-contained)** — No external OAuth/OIDC provider
  - SDK/Client: `@nestjs/jwt` ^11.0.2
  - Auth: `process.env.JWT_SECRET` with hardcoded fallback (`'super-secret-key-change-in-production'`)
  - Implementation: `src/infrastructure/adapters/out/security/jwt-token.service.ts`
  - Token expiry: 1 hour (`expiresIn: '1h'` in `src/infrastructure/modules/auth.module.ts:19`)

**Password Hashing:**
- **bcrypt** (self-contained, no external service)
  - SDK/Client: `bcrypt` ^6.0.0
  - Implementation: `src/infrastructure/adapters/out/security/bcrypt-hash.service.ts`
  - Salt rounds: 10

**No external REST APIs, SDK integrations, or third-party HTTP services detected.**

## Data Storage

**Databases:**
- **None** — No database driver installed or configured
  - Persistence: In-memory `Map<string, User>` in `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts`
  - Data is lost on process restart
  - No migration tool, no schema files, no ORM config

**File Storage:**
- **Local filesystem only** — No external file storage (S3, Cloud Storage, etc.)

**Caching:**
- **None** — No Redis, in-memory cache, or CDN configuration detected

## Authentication & Identity

**Auth Provider:**
- **Custom JWT-based** — No external identity provider (Auth0, Clerk, Cognito, etc.)
  - Implementation: Guards, decorators, and token service within `src/infrastructure/adapters/in/web/`
  - Token verification: `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`
  - Current user extraction: `src/infrastructure/adapters/in/web/decorators/current-user.decorator.ts`
  - Input validation via `class-validator` DTOs at `src/infrastructure/adapters/in/web/dtos/`

**Endpoints:**
| Method | Path | Auth Required | Description |
|--------|------|---------------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login, returns JWT + user |
| GET | `/auth/me` | Yes (Bearer JWT) | Get current user profile |
| GET | `/` | No | Health check (returns "Hello World!") |

## Monitoring & Observability

**Error Tracking:**
- **None** — No Sentry, Datadog, or similar tooling detected

**Logs:**
- **None** — No structured logging (Pino, Winston, etc.) detected
- Only NestJS built-in console logging (default behavior)

**Metrics:**
- **None** — No Prometheus, OpenTelemetry, or custom metrics detected

## CI/CD & Deployment

**Hosting:**
- **Not configured** — No Dockerfile, no cloud provider config, no platform config detected

**CI Pipeline:**
- **None** — No GitHub Actions, GitLab CI, CircleCI, or similar config files detected

## Environment Configuration

**Required env vars:**
| Variable | Source File | Default | Notes |
|----------|-------------|---------|-------|
| `PORT` | `src/main.ts` | `3000` | HTTP server listen port |
| `JWT_SECRET` | `src/infrastructure/modules/auth.module.ts` | `'super-secret-key-change-in-production'` | JWT signing key — **must be changed in production** |

**Secrets location:**
- No `.env` file or secret store detected
- JWT secret fallback is hardcoded in source (`src/infrastructure/modules/auth.module.ts:19`)

## Webhooks & Callbacks

**Incoming:**
- **None**

**Outgoing:**
- **None**

## Dependency Graph (Current Integrations)

```
Client Request
     │
     ▼
┌──────────────────────────────────┐
│   Express (NestJS Platform)       │
│   @nestjs/platform-express        │
├──────────────────────────────────┤
│   Auth Controller                 │
│   POST /auth/register             │
│   POST /auth/login                │
│   GET  /auth/me                   │
├──────────────────────────────────┤
│   Validation Layer                │
│   class-validator / class-transformer
├──────────────────────────────────┤
│   Use Cases (Application)         │
│   RegisterUseCaseImpl             │
│   LoginUseCaseImpl                │
├──────────────────────────────────┤
│   ┌────────────┬──────────────┐  │
│   │ bcrypt     │ JWT Service  │  │
│   │ (hashing)  │ (@nestjs/jwt)│  │
│   └────────────┴──────────────┘  │
├──────────────────────────────────┤
│   InMemoryUserRepository         │
│   (Map<string, User>)            │
└──────────────────────────────────┘
```

---

*Integration audit: 2026-05-27*
