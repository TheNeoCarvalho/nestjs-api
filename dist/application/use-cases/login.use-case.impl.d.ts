import { AuthResponse, LoginCommand, LoginUseCase } from '../ports/in/login.use-case';
import { HashServicePort } from '../ports/out/hash-service.port';
import { TokenServicePort } from '../ports/out/token-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';
export declare class LoginUseCaseImpl implements LoginUseCase {
    private readonly userRepository;
    private readonly hashService;
    private readonly tokenService;
    constructor(userRepository: UserRepositoryPort, hashService: HashServicePort, tokenService: TokenServicePort);
    execute(command: LoginCommand): Promise<AuthResponse>;
}
