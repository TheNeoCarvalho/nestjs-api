import { User } from '../../domain/models/user.model';
import { RegisterCommand, RegisterUseCase } from '../ports/in/register.use-case';
import { HashServicePort } from '../ports/out/hash-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';
export declare class RegisterUseCaseImpl implements RegisterUseCase {
    private readonly userRepository;
    private readonly hashService;
    constructor(userRepository: UserRepositoryPort, hashService: HashServicePort);
    execute(command: RegisterCommand): Promise<User>;
}
