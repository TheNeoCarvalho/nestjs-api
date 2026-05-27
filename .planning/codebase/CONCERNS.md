# Codebase Concerns

**Analysis Date:** 2026-05-27

## Tech Debt

### Hardcoded JWT Secret Fallback

- **Issue:** The JWT module configuration in `src/infrastructure/modules/auth.module.ts` (line 19) falls back to a hardcoded string `'super-secret-key-change-in-production'` when `process.env.JWT_SECRET` is not set. This is a well-known insecure default that could be exploited in any deployment where the environment variable is not explicitly configured.
- **Files:** `src/infrastructure/modules/auth.module.ts`
- **Impact:** In production, anyone who inspects the source code (or decompiles the `dist/` output) knows the JWT signing secret, enabling forged tokens.
- **Fix approach:** Remove the hardcoded fallback. Require `JWT_SECRET` to be explicitly set via env var; fail fast at startup if missing. Use a ConfigService (e.g., `@nestjs/config`) to centralize and validate all configuration.

### Unused Import in RegisterUseCase Port

- **Issue:** `src/application/ports/in/register.use-case.ts` imports `RegisterDto` from `src/infrastructure/adapters/in/web/dtos/register.dto.ts` (line 2) but never uses it. A comment on lines 4-5 acknowledges this is architecturally wrong ("cleaner clean architecture!") and defines a proper `RegisterCommand` interface, but the dead import remains.
- **Files:** `src/application/ports/in/register.use-case.ts`
- **Impact:** The domain/application layer has an unnecessary dependency on an infrastructure-layer DTO, violating hexagonal architecture principles. The unused import clutters the module.
- **Fix approach:** Remove the unused `import { RegisterDto }` statement.

### Unused Dependencies in package.json

- **Issue:** `passport` (^0.7.0) and `passport-jwt` (^4.0.1) are listed as runtime dependencies in `package.json` but are never imported or used anywhere in `src/` source code. The JWT guard implements authentication directly via `TokenServicePort` without Passport strategies.
- **Files:** `package.json`
- **Impact:** Unnecessary install-time overhead, larger `node_modules`, potentially confusing future developers about the intended auth strategy.
- **Fix approach:** Remove `passport` and `passport-jwt` from `dependencies`.

### ESLint sourceType Misconfiguration

- **Issue:** `eslint.config.mjs` sets `sourceType: 'commonjs'` (line 20), but the entire codebase uses ES module `import`/`export` syntax. The ESLint `sourceType` expects CommonJS `require` calls, creating a mismatch between the linter's parser expectations and the actual code.
- **Files:** `eslint.config.mjs`
- **Impact:** ESLint may not correctly parse or lint module-related patterns. Some rules may misfire or be skipped.
- **Fix approach:** Change `sourceType` to `'module'` to match the actual ES module usage.

### README Is Default NestJS Boilerplate

- **Issue:** `README.md` is the unmodified NestJS starter template. It references NestJS resources, Mau deployment, and Discord channels that are not specific to this project.
- **Files:** `README.md`
- **Impact:** New contributors or operators get no project-specific context about architecture, setup, or how to run this particular application.
- **Fix approach:** Rewrite `README.md` with project-specific content describing the hexagonal architecture, auth flow, available endpoints, and configuration.

### Boilerplate Test for AppController

- **Issue:** `src/app.controller.spec.ts` tests only that `getHello()` returns `'Hello World!'` — a default NestJS scaffold test. This provides no meaningful coverage of the project's actual business logic.
- **Files:** `src/app.controller.spec.ts`
- **Impact:** False sense of test coverage. The test passes trivially but validates nothing about the auth system.
- **Fix approach:** Remove or replace with a test that validates meaningful behavior of the root endpoint within the application context.

## Known Bugs

### AuthController getProfile Returns Unfiltered User Object

- **Symptoms:** `src/infrastructure/adapters/in/web/controllers/auth.controller.ts` line 41-42: `getProfile` returns `request['user']` directly with no explicit type filtering. While the guard strips `passwordHash` on line 28 of `jwt-auth.guard.ts`, this relies on a side-effect of the guard implementation. If the guard logic changes, password hashes could leak.
- **Files:** `src/infrastructure/adapters/in/web/controllers/auth.controller.ts`, `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`
- **Trigger:** Hit `GET /auth/me` with a valid JWT.
- **Workaround:** None needed currently — the guard strips the password. But the coupling between guard and controller is fragile.

### Swallowed Error Details in JwtAuthGuard

- **Symptoms:** In `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts` line 30-31, the `catch` block discards the original error and throws a generic `UnauthorizedException('Token inválido ou expirado.')`. This means token verification failures from `TokenServicePort.verify()` (e.g., `JsonWebTokenError`, `TokenExpiredError`) are all reported as the same generic message, making debugging difficult.
- **Files:** `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`
- **Trigger:** Any failed JWT verification (expired, malformed, wrong secret).
- **Workaround:** Check server logs for stack traces if detailed logging is configured.

## Security Considerations

### No Environment Variable Validation or Config Module

- **Risk:** Environment variables (`PORT`, `JWT_SECRET`) are accessed directly via `process.env` in `src/main.ts` and `src/infrastructure/modules/auth.module.ts` without validation, defaults (beyond the insecure hardcoded JWT fallback), or a centralized configuration module. A missing `JWT_SECRET` in production silently uses the insecure fallback.
- **Files:** `src/main.ts`, `src/infrastructure/modules/auth.module.ts`
- **Current mitigation:** None.
- **Recommendations:**
  - Install `@nestjs/config` and use `ConfigModule.forRoot()` to load and validate env vars.
  - Use `Joi` (or `class-validator`) to validate that `JWT_SECRET` is present and meets minimum length requirements at startup.
  - Fail fast if required env vars are missing.

### No Security Middleware (CORS, Helmet, Rate Limiting)

- **Risk:** `src/main.ts` creates the app with `NestFactory.create(AppModule)` but does not configure CORS, helmet (HTTP headers), or rate limiting. In production, this exposes the API to common web attacks (XSS, clickjacking, brute force).
- **Files:** `src/main.ts`
- **Current mitigation:** None.
- **Recommendations:**
  - Enable CORS with explicit allowed origins: `app.enableCors({ origin: [...] })`.
  - Add `helmet` middleware for security headers.
  - Add rate limiting (e.g., `@nestjs/throttler`) on auth endpoints to prevent brute force.

### No Input Rate Limiting on Auth Endpoints

- **Risk:** `POST /auth/login` and `POST /auth/register` have no rate limiting. An attacker can brute-force passwords or create mass registrations without restriction.
- **Files:** `src/infrastructure/adapters/in/web/controllers/auth.controller.ts`
- **Current mitigation:** Only the implicit password length validation (min 6 chars via class-validator).
- **Recommendations:** Implement rate limiting (e.g., `@nestjs/throttler`) with stricter limits on `/auth/login` and `/auth/register`.

### No `.gitignore` in Project Root

- **Risk:** There is no `.gitignore` file in the project root. The `dist/` directory (compiled JS output with source maps) is present and could be committed to version control, bloating the repository and exposing compiled code.
- **Files:** Root project directory (`.gitignore` missing)
- **Current mitigation:** None. The `dist/` directory currently exists on disk.
- **Recommendations:** Create a `.gitignore` that at minimum excludes `node_modules/`, `dist/`, `.env`, and `coverage/`.

## Performance Bottlenecks

### In-Memory User Repository — No Scaling

- **Problem:** `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts` uses a `Map<string, User>` in memory. All user data is lost on process restart. The `findByEmail` method (lines 14-20) performs an O(n) linear scan over all users on every login attempt.
- **Files:** `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts`
- **Cause:** Intended as a development placeholder, but no database adapter exists yet.
- **Improvement path:**
  - Replace with a real database (PostgreSQL, MongoDB, etc.) using an ORM (Prisma, TypeORM, MikroORM).
  - Add an index on `email` for O(1) lookups.
  - Implement the `UserRepositoryPort` interface for the chosen database.

### No Database Connection Pooling or Transaction Support

- **Problem:** The application has no database layer at all. When one is added, there is no existing pattern for connection pooling, migrations, or transactional operations.
- **Files:** `src/infrastructure/adapters/out/persistence/` (entire directory)
- **Cause:** The in-memory repository was never upgraded to a persistent store.
- **Improvement path:** Add database infrastructure alongside `InMemoryUserRepository` (can coexist), with environment-based selection.

## Fragile Areas

### AuthController — Direct Reliance on Guard Side-Effects

- **Files:** `src/infrastructure/adapters/in/web/controllers/auth.controller.ts`, `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`, `src/infrastructure/adapters/in/web/decorators/current-user.decorator.ts`
- **Why fragile:** The `GET /auth/me` endpoint returns `request.user` populated as a side-effect of `JwtAuthGuard.canActivate()`. The `CurrentUser` decorator simply reads `request.user`. Any change to how the guard attaches the user (property name, shape, availability) silently breaks the endpoint. There is no explicit contract between the guard and the controller.
- **Safe modification:** Add an explicit interface for the request user shape. Use the `ExecutionContext` type properly in the decorator.
- **Test coverage:** No unit or integration tests exist for `JwtAuthGuard`, `DomainExceptionFilter`, `CurrentUser` decorator, or the `AuthController`.

### DomainExceptionFilter — Missing Error Type Coverage

- **Files:** `src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts`
- **Why fragile:** The filter handles 3 specific exception types (`UserAlreadyExistsException`, `InvalidCredentialsException`, `UserNotFoundException`) and defaults all others to `400 BAD_REQUEST`. Any new `DomainException` subclass added without updating this filter will silently get the wrong HTTP status code.
- **Safe modification:** Add a `default` handler that returns `500 INTERNAL_SERVER_ERROR` for unknown domain exceptions to avoid false 400s.
- **Test coverage:** No tests exist for the exception filter.

## Scaling Limits

### In-Memory Storage

- **Current capacity:** Unlimited in theory (bounded by available RAM), but data is not persistent.
- **Limit:** No persistence means all data is lost on restart. No horizontal scaling possible (each instance has its own isolated data).
- **Scaling path:** Replace `InMemoryUserRepository` with a database-backed adapter (see Performance section). Use a shared database accessible by all application instances.

## Dependencies at Risk

### bcrypt on Windows (Native Module)

- **Risk:** `bcrypt` ^6.0.0 is a native C++ addon that requires compilation during `npm install`. On Windows without build tools (Visual Studio, `windows-build-tools`), installation can fail or require workarounds. `bcryptjs` is a pure-JS alternative that avoids this issue.
- **Impact:** Developer onboarding friction on Windows machines. CI pipelines on Windows runners may need extra setup.
- **Migration plan:** Replace `bcrypt` with `bcryptjs` for zero native dependencies, or ensure build tools are documented in prerequisites.

### passport / passport-jwt — Unused

- **Risk:** Listed as dependencies but unused anywhere in source code. If removed, no functionality breaks. If kept, they may eventually be used inconsistently alongside the current `TokenServicePort` approach.
- **Impact:** Confusion about the intended auth strategy; wasted install time/space.
- **Migration plan:** Remove from `dependencies` in `package.json`.

## Missing Critical Features

### No Database/Data Persistence

- **Problem:** The application cannot store or retrieve users across restarts. All registered users are lost when the process stops. This makes the application non-functional for any real use case.
- **Blocks:** Production deployment, any meaningful data retention, session persistence.
- **Priority:** High

### No User Profile Update or Deletion

- **Problem:** The domain model (`User`) and repository offer no `update` or `delete` methods. Users can register, log in, and view their profile, but cannot update their name/email/password or delete their account.
- **Files:** `src/domain/models/user.model.ts`, `src/application/ports/out/user-repository.port.ts`
- **Blocks:** Basic user account management functionality.
- **Priority:** Medium

### No Password Reset Flow

- **Problem:** There is no mechanism for users to reset forgotten passwords.
- **Blocks:** Standard auth requirement for any user-facing application.
- **Priority:** Medium

## Test Coverage Gaps

### Untested: AuthController

- **What's not tested:** The `POST /auth/register`, `POST /auth/login`, and `GET /auth/me` endpoints have no unit or integration tests. The controller's response formatting (stripping `passwordHash`) is untested.
- **Files:** `src/infrastructure/adapters/in/web/controllers/auth.controller.ts`
- **Risk:** Changes to the controller logic or response shape could break API contracts without detection.
- **Priority:** High

### Untested: JwtAuthGuard

- **What's not tested:** Token extraction from headers, token verification failures (expired, malformed, wrong secret), missing token, user lookup failures.
- **Files:** `src/infrastructure/adapters/in/web/guards/jwt-auth.guard.ts`
- **Risk:** The guard is the primary auth enforcement point. A bug here could allow unauthenticated access or block legitimate users.
- **Priority:** High

### Untested: DomainExceptionFilter

- **What's not tested:** HTTP status code mapping for each exception type, error response shape, unknown exception handling.
- **Files:** `src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts`
- **Risk:** Authentication errors could return wrong HTTP status codes, confusing clients.
- **Priority:** Medium

### Untested: Infrastructure Adapters (Out)

- **What's not tested:** `InMemoryUserRepository`, `BcryptHashService`, `JwtTokenService` have no tests.
- **Files:** `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts`, `src/infrastructure/adapters/out/security/bcrypt-hash.service.ts`, `src/infrastructure/adapters/out/security/jwt-token.service.ts`
- **Risk:** While these are implementation details, regressions in these adapters break the entire auth flow.
- **Priority:** Medium

### Missing E2E Tests for Auth Flow

- **What's not tested:** The only E2E test (`test/app.e2e-spec.ts`) tests `GET /` returning `Hello World!`. There are no E2E tests for the registration → login → profile retrieval flow.
- **Files:** `test/app.e2e-spec.ts`
- **Risk:** The full request-response cycle through controllers, guards, filters, and use cases is untested.
- **Priority:** High

---

*Concerns audit: 2026-05-27*
