# Coding Conventions

**Analysis Date:** 2026-05-27

## Naming Patterns

**Files:**
- `kebab-case` for all source files: `login.use-case.ts`, `register.use-case.impl.ts`, `jwt-token.service.ts`, `in-memory-user.repository.ts`
- `kebab-case` for spec files: `login.use-case.impl.spec.ts`, `app.controller.spec.ts`
- DTO files use `kebab-case`: `login.dto.ts`, `register.dto.ts`
- Suffix indicates layer/role: `.use-case.ts` (port), `.use-case.impl.ts` (implementation), `.service.ts`, `.repository.ts`, `.port.ts`, `.dto.ts`, `.filter.ts`, `.guard.ts`, `.decorator.ts`, `.model.ts`, `.exception.ts`, `.module.ts`

**Classes:**
- `PascalCase` for all classes: `User`, `AppController`, `AppService`, `LoginUseCaseImpl`, `BcryptHashService`, `DomainException`, `InMemoryUserRepository`
- Abstract classes: `PascalCase` with descriptive name: `LoginUseCase`, `HashServicePort`, `UserRepositoryPort`

**Interfaces:**
- `PascalCase` with descriptive names: `LoginCommand`, `AuthResponse`, `TokenPayload`, `RegisterCommand`
- Interface files are named with role suffix: `login.use-case.ts`, `register.use-case.ts` (contain both interface and abstract class)

**Functions/Methods:**
- `camelCase` for all methods: `execute()`, `getHello()`, `findByEmail()`, `create()`, `generate()`, `verify()`, `hash()`, `compare()`, `extractTokenFromHeader()`

**Variables:**
- `camelCase` for all local variables and parameters: `appController`, `accessToken`, `passwordHash`, `existingUser`, `userId`
- `camelCase` for class properties with `readonly` where immutable: `private readonly users`, `private readonly saltRounds`
- `camelCase` for constructor-injected dependencies: `private readonly appService`, `private readonly userRepository`

**Types:**
- `PascalCase` for type aliases: `TokenPayload`, `LoginCommand`, `AuthResponse`, `RegisterCommand`
- Domain exception classes: `PascalCase` with `Exception` suffix: `DomainException`, `UserAlreadyExistsException`, `InvalidCredentialsException`, `UserNotFoundException`

**Constants:**
- `camelCase` for instance-level constants: `saltRounds`
- `SCREAMING_SNAKE_CASE` for environment variable references: `process.env.JWT_SECRET`, `process.env.PORT`

**Decorators:**
- `PascalCase` for custom decorators: `@CurrentUser`, `@UseFilters(DomainExceptionFilter)`, `@UseGuards(JwtAuthGuard)`
- NestJS built-in decorators: `@Controller()`, `@Get()`, `@Post()`, `@Body()`, `@Injectable()`, `@Module()`, `@Catch()`

## Code Style

**Formatting:**
- Tool: **Prettier** v3.4.2 (`eslint-plugin-prettier` integrated into ESLint)
- Config file: `.prettierrc`
- Key settings:
  - `singleQuote: true`
  - `trailingComma: "all"`
  - `endOfLine: "auto"` (set via ESLint rule)
- Format command: `npm run format` (runs `prettier --write "src/**/*.ts" "test/**/*.ts"`)

**Linting:**
- Tool: **ESLint** v9.18.0 with flat config (`eslint.config.mjs`)
- Config extends:
  - `@eslint/js` (recommended)
  - `typescript-eslint` (`recommendedTypeChecked`)
  - `eslint-plugin-prettier/recommended`
- Source type: `commonjs` (despite TypeScript ESM syntax)
- Parser: TypeScript-ESLint with `projectService: true`
- Key rules:
  - `@typescript-eslint/no-explicit-any`: `off` (explicit `any` is permitted; see `src/infrastructure/adapters/in/web/controllers/auth.controller.ts` line 41: `@CurrentUser() user: any`)
  - `@typescript-eslint/no-floating-promises`: `warn`
  - `@typescript-eslint/no-unsafe-argument`: `warn`
  - `prettier/prettier`: `error` with `endOfLine: "auto"`
- Lint command: `npm run lint`

**TypeScript:**
- Config: `tsconfig.json`
- Target: `ES2023`
- Module: `nodenext` with `nodenext` resolution
- Strict checks: `strictNullChecks: true`, `noImplicitAny: true`, `strictBindCallApply: true`
- Decorators: `emitDecoratorMetadata: true`, `experimentalDecorators: true`
- Build: `tsconfig.build.json` excludes `node_modules`, `test`, `dist`, and `**/*spec.ts`

## Import Organization

**Order:**
1. External/NestJS framework imports (absolute from packages):
   ```typescript
   import { Controller, Get } from '@nestjs/common';
   import { JwtService } from '@nestjs/jwt';
   import * as bcrypt from 'bcrypt';
   import { randomUUID } from 'crypto';
   ```
2. Internal project imports (relative paths):
   ```typescript
   import { User } from '../../domain/models/user.model';
   import { LoginUseCase } from '../ports/in/login.use-case';
   ```
3. Relative paths use `../../../` style — no path aliases configured.

**Path Aliases:**
- Not configured in `tsconfig.json` (no `@/` or similar aliases). All imports use relative paths.

**Import Conventions:**
- Named imports preferred: `import { Test, TestingModule } from '@nestjs/testing'`
- Namespace import for bcrypt: `import * as bcrypt from 'bcrypt'`
- Type imports are not explicitly separated with `import type` — standard `import` used for types/interfaces

## Error Handling

**Patterns:**
1. **Domain exceptions** — Errors are modeled as classes extending an abstract `DomainException`:
   ```typescript
   // src/domain/exceptions/domain.exception.ts
   export abstract class DomainException extends Error {
     constructor(message: string) {
       super(message);
       this.name = this.constructor.name;
       Error.captureStackTrace(this, this.constructor);
     }
   }
   ```
2. **Exception hierarchy** — Specific exceptions extend `DomainException`:
   - `UserAlreadyExistsException(email)` — 409 Conflict
   - `InvalidCredentialsException()` — 401 Unauthorized
   - `UserNotFoundException(id)` — 404 Not Found
3. **Global exception filter** — `DomainExceptionFilter` (`@Catch(DomainException)`) maps domain exceptions to HTTP status codes:
   ```typescript
   // src/infrastructure/adapters/in/web/filters/domain-exception.filter.ts
   if (exception instanceof UserAlreadyExistsException) {
     status = HttpStatus.CONFLICT;
   } else if (exception instanceof InvalidCredentialsException) {
     status = HttpStatus.UNAUTHORIZED;
   } else if (exception instanceof UserNotFoundException) {
     status = HttpStatus.NOT_FOUND;
   }
   ```
4. **Use case error flow** — Domain exceptions are thrown in application use cases and bubble up to the filter:
   ```typescript
   // Application use cases throw domain exceptions
   throw new InvalidCredentialsException();
   throw new UserAlreadyExistsException(command.email);
   ```
5. **Guard error handling** — `JwtAuthGuard` throws NestJS `UnauthorizedException` with Portuguese messages for auth failures.
6. **No try/catch in controllers** — Controllers delegate error handling entirely to filters. No try/catch blocks in controller methods.

**Do NOT:**
- Catch domain exceptions in use cases — let them propagate to the filter layer
- Use generic `Error` throws — always use domain-specific exception classes

## Logging

**Framework:** Not explicitly configured — uses NestJS default logger (no custom logger injected). No `console.log` or `Logger` usage found in source code.

**Patterns:**
- Currently no logging statements in controllers, use cases, or services.
- `bootstrap()` in `src/main.ts` uses NestFactory without custom logger options.

## Comments

**When to Comment:**
- Portuguese-language comments are used sparingly for rationale or non-obvious decisions:
  - `// Habilita validação global de DTOs usando class-validator` — explains a configuration decision
  - `// Formata o retorno para não exibir o hash da senha` — explains data transformation
  - `// Desacopla a senha para não trafegar no Request` — explains security decision
  - `// Note: To avoid importing DTOs from infrastructure... That is cleaner clean architecture!` — explains an architectural decision
- No comments on trivial code (getters, simple returns)
- Comments are in **Portuguese** (Brazilian)

**JSDoc/TSDoc:**
- Not used in any source files. No JSDoc/TSDoc annotations found.

## Function Design

**Size:** All functions are compact (typically 3-15 lines). Use case `execute()` methods are the largest at ~15-20 lines.

**Parameters:**
- Use case methods accept a single command object parameter (`LoginCommand`, `RegisterCommand`) instead of spreading arguments.
- Constructor injection for dependencies (via NestJS DI or manual instantiation in tests).
- DTOs used as controller parameter types via `@Body()` decorator.

**Return Values:**
- All methods are synchronous unless I/O is involved.
- Async methods return `Promise<T>` consistently.
- The `AuthResponse` interface defines structured return types for login.
- Controllers return plain objects (auto-serialized to JSON by NestJS).

**Method Visibility:**
- Private helper methods use `private` keyword: `private extractTokenFromHeader()`
- Public methods explicitly typed: `async execute(command: LoginCommand): Promise<AuthResponse>`

## Module Design

**Exports:**
- NestJS `@Module()` decorator with `exports` array for cross-module sharing.
- `AuthModule` exports `UserRepositoryPort`, `TokenServicePort`, `JwtAuthGuard`.

**Barrel Files:**
- Not used. Each file is imported directly by its path. No `index.ts` files in directories.

**Module Organization:**
- Root module (`AppModule`) imports feature modules (`AuthModule`).
- Feature module (`AuthModule`) registers all providers (ports bound to adapters via `useClass` and `useFactory`).
- Use case implementations are wired via `useFactory` to keep them framework-agnostic (no `@Injectable()` on use cases).

**Port/Adapter Separation:**
- Ports (interfaces/abstract classes) live in `src/application/ports/`
- Adapter implementations live in `src/infrastructure/adapters/`
- Ports never import from adapters (Dependency Inversion Principle)

## Hexagonal Architecture Conventions

- **Domain layer** (`src/domain/`): Contains models (`user.model.ts`) and exceptions (`domain.exception.ts`). Zero framework dependencies.
- **Application layer** (`src/application/`): Contains use cases and port interfaces. Zero NestJS imports in `use-cases/` or `ports/` directories.
- **Infrastructure layer** (`src/infrastructure/`): Contains NestJS-specific code — controllers, DTOs, guards, filters, concrete adapters.
- Use cases are NOT decorated with `@Injectable()` — they are plain TypeScript classes wired via `useFactory` in the module.

---

*Convention analysis: 2026-05-27*
