# Technology Stack

**Analysis Date:** 2026-05-27

## Languages

**Primary:**
- TypeScript 5.7.3 — All source code in `src/` and `test/`

**Secondary:**
- JavaScript — Jest transforms and some config files (`eslint.config.mjs`)

## Runtime

**Environment:**
- Node.js (via NestJS platform — ^11.0.1, compatible with Node >=18)
- Module system: CommonJS (`sourceType: 'commonjs'` in ESLint config)

**Package Manager:**
- npm
- Lockfile: `package-lock.json` (present)

## Frameworks

**Core:**
- NestJS ^11.0.1 — Primary application framework. Controllers, modules, DI, guards, filters, pipes
  - `@nestjs/core` — Core runtime
  - `@nestjs/common` — Decorators, pipes, filters, guards
  - `@nestjs/platform-express` — Express HTTP adapter (underlying web server)
  - `@nestjs/jwt` ^11.0.2 — JWT token generation and verification
  - `@nestjs/passport` ^11.0.5 — Passport integration for NestJS

**Testing:**
- Jest ^30.0.0 — Test runner (configured in `package.json` under `jest` key)
- ts-jest ^29.2.5 — TypeScript transformer for Jest
- supertest ^7.0.0 — HTTP integration testing
- `@nestjs/testing` ^11.0.1 — NestJS test utilities
- E2E test config: `test/jest-e2e.json`

**Build/Dev:**
- TypeScript compiler via `tsc` — Build output to `dist/` (`tsconfig.json`, `tsconfig.build.json`)
- `@nestjs/cli` ^11.0.0 — NestJS CLI (`nest build`, `nest start`)
- `@nestjs/schematics` ^11.0.0 — NestJS code generation schematics
- `ts-loader` ^9.5.2 — Webpack TypeScript loader (used by NestJS build)
- `ts-node` ^10.9.2 — TypeScript execution for dev
- `tsconfig-paths` ^4.2.0 — Path resolution for TypeScript

## Key Dependencies

**Critical:**
- `@nestjs/jwt` ^11.0.2 — JWT sign/verify for auth tokens. Configured in `src/infrastructure/modules/auth.module.ts` with 1h expiry
- `bcrypt` ^6.0.0 — Password hashing (10 salt rounds, in `src/infrastructure/adapters/out/security/bcrypt-hash.service.ts`)
- `passport` ^0.7.0 / `passport-jwt` ^4.0.1 — JWT strategy (used indirectly via guards)
- `class-validator` ^0.15.1 / `class-transformer` ^0.5.1 — DTO validation in `src/infrastructure/adapters/in/web/dtos/`
- `reflect-metadata` ^0.2.2 — Required by NestJS decorators
- `rxjs` ^7.8.1 — Reactive extensions (NestJS dependency)

**Infrastructure:**
- No database driver — Persistence is in-memory only (`Map<string, User>` in `src/infrastructure/adapters/out/persistence/in-memory-user.repository.ts`)
- No caching layer
- No message broker

## Configuration

**Environment:**
- No `.env` file detected
- `process.env.PORT` — Server port (defaults to 3000 in `src/main.ts`)
- `process.env.JWT_SECRET` — JWT signing secret (fallback to hardcoded `'super-secret-key-change-in-production'` in `src/infrastructure/modules/auth.module.ts`)
- Env vars referenced directly in source code (not centralized)

**Build:**
- `tsconfig.json` — TypeScript config targeting ES2023, `nodenext` module, decorator metadata enabled
- `tsconfig.build.json` — Extends base, excludes `node_modules`, `test`, `dist`, `**/*spec.ts`
- `nest-cli.json` — NestJS CLI config, source root `src/`, deletes output dir on build

**Linting & Formatting:**
- `eslint.config.mjs` — ESLint 9 flat config, TypeScript-ESLint, Prettier plugin
- `.prettierrc` — Single quotes, trailing commas

## Platform Requirements

**Development:**
- Node.js >= 18 (required by NestJS 11)
- npm (lockfile: `package-lock.json`)
- Run `npm install`, then `npm run start:dev`

**Production:**
- Built via `npm run build` → outputs to `dist/`
- Start with `npm run start:prod` (which runs `node dist/main`)
- No Dockerfile detected
- No deployment configuration detected

---

*Stack analysis: 2026-05-27*
