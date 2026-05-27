# Testing Patterns

**Analysis Date:** 2026-05-27

## Test Framework

**Runner:**
- **Jest** v30 (configured via `package.json`)
- Config: Inline in `package.json` under `"jest"` key
- E2E Config: `test/jest-e2e.json`

**Assertion Library:**
- Jest built-in `expect` with matchers

**Type System:**
- `@types/jest` v30 for TypeScript test support
- `ts-jest` v29 as the TypeScript transformer

**Run Commands:**
```bash
npm run test                    # jest — run all unit tests
npm run test:watch              # jest --watch — watch mode
npm run test:cov                # jest --coverage — with coverage report
npm run test:debug              # node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand
npm run test:e2e                # jest --config ./test/jest-e2e.json — end-to-end tests
```

## Jest Configuration

**Unit Tests (`package.json`):**
```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": "src",
  "testRegex": ".*\\.spec\\.ts$",
  "transform": { "^.+\\.(t|j)s$": "ts-jest" },
  "collectCoverageFrom": ["**/*.(t|j)s"],
  "coverageDirectory": "../coverage",
  "testEnvironment": "node"
}
```

**E2E Tests (`test/jest-e2e.json`):**
```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": { "^.+\\.(t|j)s$": "ts-jest" }
}
```

## Test File Organization

**Location:**
- Unit spec files are **co-located** with their source files: `src/app.controller.spec.ts` alongside `src/app.controller.ts`, `src/application/use-cases/login.use-case.impl.spec.ts` alongside `src/application/use-cases/login.use-case.impl.ts`
- E2E test files live in `test/` directory: `test/app.e2e-spec.ts`

**Naming:**
- Unit tests: `*.spec.ts` (e.g., `login.use-case.impl.spec.ts`, `app.controller.spec.ts`)
- E2E tests: `*.e2e-spec.ts` (e.g., `app.e2e-spec.ts`)

**Structure:**
```
src/
├── app.controller.ts
├── app.controller.spec.ts          ← co-located
├── application/
│   └── use-cases/
│       ├── login.use-case.impl.ts
│       ├── login.use-case.impl.spec.ts  ← co-located
│       ├── register.use-case.impl.ts
│       └── register.use-case.impl.spec.ts  ← co-located
test/
├── app.e2e-spec.ts                 ← e2e separate directory
└── jest-e2e.json
```

## Test Structure

**Suite Organization:**
- Use `describe()` for grouping by class/component:
  ```typescript
  describe('AppController', () => { ... });
  describe('LoginUseCaseImpl', () => { ... });
  describe('RegisterUseCaseImpl', () => { ... });
  describe('AppController (e2e)', () => { ... });
  ```

- Nested `describe()` for sub-features:
  ```typescript
  describe('AppController', () => {
    describe('root', () => {
      it('should return "Hello World!"', () => { ... });
    });
  });
  ```

**Setup Pattern:**
- `beforeEach(async () => { ... })` for test module compilation and instance creation.
- For NestJS integration, use `Test.createTestingModule()` from `@nestjs/testing`:
  ```typescript
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
    appController = app.get<AppController>(AppController);
  });
  ```
- For pure unit tests (no NestJS DI), instantiate classes directly with manual mocks:
  ```typescript
  beforeEach(() => {
    // Mock creation and manual injection
    useCase = new LoginUseCaseImpl(userRepositoryMock, hashServiceMock, tokenServiceMock);
  });
  ```

**Teardown Pattern:**
- `afterEach(async () => { await app.close(); })` only in E2E tests to shut down the HTTP server.

**Assertion Patterns:**
- `expect(result).toBeDefined()` — check existence
- `expect(result.accessToken).toBe('jwt_access_token')` — exact value match
- `expect(mock.method).toHaveBeenCalledWith(arg1, arg2)` — verify interactions
- `expect(mock.method).not.toHaveBeenCalled()` — verify methods NOT called
- `expect(controller.getHello()).toBe('Hello World!')` — synchronous assertion

## Mocking

**Framework:** Manual Jest mocks using `jest.fn()` and `jest.Mocked<>` utility type.

**Patterns:**

1. **Mock variable declaration:** Strongly typed via `jest.Mocked<PortType>`:
   ```typescript
   let userRepositoryMock: jest.Mocked<UserRepositoryPort>;
   let hashServiceMock: jest.Mocked<HashServicePort>;
   ```

2. **Mock implementation:** Create plain objects with `jest.fn()` for each method, cast via `as any`:
   ```typescript
   userRepositoryMock = {
     save: jest.fn(),
     findByEmail: jest.fn(),
     findById: jest.fn(),
   } as any;
   ```

3. **Mock return values:** Use `mockResolvedValue()` for async methods:
   ```typescript
   userRepositoryMock.findByEmail.mockResolvedValue(user);
   hashServiceMock.compare.mockResolvedValue(true);
   tokenServiceMock.generate.mockResolvedValue('jwt_access_token');
   ```

4. **Mock implementation for identity:** Use `mockImplementation` when the mock should return its input:
   ```typescript
   userRepositoryMock.save.mockImplementation(async (user) => user);
   ```

**What to Mock:**
- All port interfaces (`UserRepositoryPort`, `HashServicePort`, `TokenServicePort`)
- External library calls (bcrypt, JWT service) are replaced via port implementations

**What NOT to Mock:**
- Domain models (`User`) — used directly in tests via factory methods
- Domain exceptions — imported and used in `toThrow()` assertions
- The class under test — always tested directly, not mocked

## Fixtures and Factories

**Test Data:**
Domain model creation uses the static factory method directly in tests:
```typescript
const user = User.create('id-123', command.email, 'hashed_password', 'John Doe');
const existingUser = User.create('id-123', command.email, 'existing_hash', command.name);
```

**Command Objects:**
Inline plain objects for use case commands:
```typescript
const command = {
  email: 'test@example.com',
  password: 'password123',
  name: 'John Doe',
};
```

**Location:**
- No separate fixtures directory or factory files. Test data is constructed inline within each `it()` block.
- No fixture/factory helper modules exist.

## Coverage

**Requirements:** Not enforced (no threshold configured in `package.json` jest config).

**Settings:**
- `collectCoverageFrom: ["**/*.(t|j)s"]` — collects from all files
- `coverageDirectory: "../coverage"` — output to `coverage/` at project root

**View Coverage:**
```bash
npm run test:cov
```

## Test Types

**Unit Tests:**
- Scope: Individual classes in isolation (use cases, controllers)
- Dependencies: Mocked at port boundaries
- No NestJS DI container used for use case tests — pure TypeScript instantiation with manual constructor injection
- NestJS `TestingModule` used when testing framework-integrated components (e.g., `AppController`)

**Integration Tests:**
- Not present in the codebase currently. Only unit and E2E tests exist.

**E2E Tests:**
- Framework: **supertest** v7 (`@types/supertest` v7)
- File: `test/app.e2e-spec.ts`
- Pattern: Compile full `AppModule` via `Test.createTestingModule`, create a Nest application via `moduleFixture.createNestApplication()`, then make HTTP requests via `request(app.getHttpServer())`:
  ```typescript
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
  ```

## Common Patterns

**Async Testing:**
Always use `async/await` with `expect().rejects` for error testing:
```typescript
await expect(useCase.execute(command)).rejects.toThrow(InvalidCredentialsException);
```

**Error Testing:**
Three-part pattern for error scenarios:
1. Set up preconditions (e.g., mock returns `null`)
2. Assert the rejection with `.rejects.toThrow()`
3. Verify that downstream methods were NOT called (negative interaction assertions):
```typescript
it('deve lançar InvalidCredentialsException se o usuário não for encontrado', async () => {
  const command = { email: 'nonexistent@example.com', password: 'password123' };

  userRepositoryMock.findByEmail.mockResolvedValue(null);

  await expect(useCase.execute(command)).rejects.toThrow(InvalidCredentialsException);
  expect(hashServiceMock.compare).not.toHaveBeenCalled();
  expect(tokenServiceMock.generate).not.toHaveBeenCalled();
});
```

**Happy Path Testing:**
Arrange-Act-Assert pattern with interaction verification:
1. Arrange: Set up command and mock return values
2. Act: Call `useCase.execute(command)`
3. Assert: Verify result value AND verify mock interactions:
```typescript
expect(result.accessToken).toBe('jwt_access_token');
expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(command.email);
expect(hashServiceMock.compare).toHaveBeenCalledWith(command.password, user.passwordHash);
expect(tokenServiceMock.generate).toHaveBeenCalledWith({ sub: user.id, email: user.email });
```

**Test Description Language:**
Test names are written in **Portuguese (Brazilian)**, describing the behavior:
- `'deve logar com sucesso e retornar token e usuário'` (should login successfully and return token and user)
- `'deve lançar InvalidCredentialsException se o usuário não for encontrado'` (should throw InvalidCredentialsException if user not found)
- `'deve registrar um novo usuário com sucesso'` (should register a new user successfully)

**Controller Testing Pattern (NestJS):**
Controllers are tested via `@nestjs/testing` `Test.createTestingModule` with real providers:
```typescript
beforeEach(async () => {
  const app: TestingModule = await Test.createTestingModule({
    controllers: [AppController],
    providers: [AppService],
  }).compile();
  appController = app.get<AppController>(AppController);
});
```

## Coverage Gaps

- No tests exist for `AuthController`, `JwtAuthGuard`, `DomainExceptionFilter`, `JwtTokenService`, `BcryptHashService`, or `InMemoryUserRepository`
- No integration tests between controller + use case + repository
- No tests for the `CurrentUser` decorator
- No tests for the `User` model (simple class with no logic, but could benefit from creation validation)
- Coverage threshold not enforced — no minimum % configured

---

*Testing analysis: 2026-05-27*
