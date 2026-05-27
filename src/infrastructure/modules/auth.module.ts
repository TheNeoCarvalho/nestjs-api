import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { LoginUseCase } from '../../application/ports/in/login.use-case';
import { RegisterUseCase } from '../../application/ports/in/register.use-case';
import { HashServicePort } from '../../application/ports/out/hash-service.port';
import { TokenServicePort } from '../../application/ports/out/token-service.port';
import { UserRepositoryPort } from '../../application/ports/out/user-repository.port';
import { LoginUseCaseImpl } from '../../application/use-cases/login.use-case.impl';
import { RegisterUseCaseImpl } from '../../application/use-cases/register.use-case.impl';
import { AuthController } from '../adapters/in/web/controllers/auth.controller';
import { JwtAuthGuard } from '../adapters/in/web/guards/jwt-auth.guard';
import { InMemoryUserRepository } from '../adapters/out/persistence/in-memory-user.repository';
import { BcryptHashService } from '../adapters/out/security/bcrypt-hash.service';
import { JwtTokenService } from '../adapters/out/security/jwt-token.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-key-change-in-production',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    // Secondary Adapters (Adapters Out)
    {
      provide: UserRepositoryPort,
      useClass: InMemoryUserRepository,
    },
    {
      provide: HashServicePort,
      useClass: BcryptHashService,
    },
    {
      provide: TokenServicePort,
      useClass: JwtTokenService,
    },
    // Primary Ports / Use Cases (wired via factory to keep them framework-agnostic)
    {
      provide: RegisterUseCase,
      useFactory: (userRepo: UserRepositoryPort, hashService: HashServicePort) => {
        return new RegisterUseCaseImpl(userRepo, hashService);
      },
      inject: [UserRepositoryPort, HashServicePort],
    },
    {
      provide: LoginUseCase,
      useFactory: (
        userRepo: UserRepositoryPort,
        hashService: HashServicePort,
        tokenService: TokenServicePort,
      ) => {
        return new LoginUseCaseImpl(userRepo, hashService, tokenService);
      },
      inject: [UserRepositoryPort, HashServicePort, TokenServicePort],
    },
    // Guards
    JwtAuthGuard,
  ],
  exports: [UserRepositoryPort, TokenServicePort, JwtAuthGuard],
})
export class AuthModule {}
