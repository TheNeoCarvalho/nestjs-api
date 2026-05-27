import { CanActivate, ExecutionContext } from '@nestjs/common';
import { TokenServicePort } from '../../../../../application/ports/out/token-service.port';
import { UserRepositoryPort } from '../../../../../application/ports/out/user-repository.port';
export declare class JwtAuthGuard implements CanActivate {
    private readonly tokenService;
    private readonly userRepository;
    constructor(tokenService: TokenServicePort, userRepository: UserRepositoryPort);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private extractTokenFromHeader;
}
