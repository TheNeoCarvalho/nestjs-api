"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const login_use_case_1 = require("../../application/ports/in/login.use-case");
const register_use_case_1 = require("../../application/ports/in/register.use-case");
const hash_service_port_1 = require("../../application/ports/out/hash-service.port");
const token_service_port_1 = require("../../application/ports/out/token-service.port");
const user_repository_port_1 = require("../../application/ports/out/user-repository.port");
const login_use_case_impl_1 = require("../../application/use-cases/login.use-case.impl");
const register_use_case_impl_1 = require("../../application/use-cases/register.use-case.impl");
const auth_controller_1 = require("../adapters/in/web/controllers/auth.controller");
const jwt_auth_guard_1 = require("../adapters/in/web/guards/jwt-auth.guard");
const in_memory_user_repository_1 = require("../adapters/out/persistence/in-memory-user.repository");
const bcrypt_hash_service_1 = require("../adapters/out/security/bcrypt-hash.service");
const jwt_token_service_1 = require("../adapters/out/security/jwt-token.service");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule.register({
                secret: process.env.JWT_SECRET || 'super-secret-key-change-in-production',
                signOptions: { expiresIn: '1h' },
            }),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [
            {
                provide: user_repository_port_1.UserRepositoryPort,
                useClass: in_memory_user_repository_1.InMemoryUserRepository,
            },
            {
                provide: hash_service_port_1.HashServicePort,
                useClass: bcrypt_hash_service_1.BcryptHashService,
            },
            {
                provide: token_service_port_1.TokenServicePort,
                useClass: jwt_token_service_1.JwtTokenService,
            },
            {
                provide: register_use_case_1.RegisterUseCase,
                useFactory: (userRepo, hashService) => {
                    return new register_use_case_impl_1.RegisterUseCaseImpl(userRepo, hashService);
                },
                inject: [user_repository_port_1.UserRepositoryPort, hash_service_port_1.HashServicePort],
            },
            {
                provide: login_use_case_1.LoginUseCase,
                useFactory: (userRepo, hashService, tokenService) => {
                    return new login_use_case_impl_1.LoginUseCaseImpl(userRepo, hashService, tokenService);
                },
                inject: [user_repository_port_1.UserRepositoryPort, hash_service_port_1.HashServicePort, token_service_port_1.TokenServicePort],
            },
            jwt_auth_guard_1.JwtAuthGuard,
        ],
        exports: [user_repository_port_1.UserRepositoryPort, token_service_port_1.TokenServicePort, jwt_auth_guard_1.JwtAuthGuard],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map