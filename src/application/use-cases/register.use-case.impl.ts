import { randomUUID } from 'crypto';
import { UserAlreadyExistsException } from '../../domain/exceptions/domain.exception';
import { User } from '../../domain/models/user.model';
import { RegisterCommand, RegisterUseCase } from '../ports/in/register.use-case';
import { HashServicePort } from '../ports/out/hash-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';

export class RegisterUseCaseImpl implements RegisterUseCase {
  constructor(
    private readonly userRepository: UserRepositoryPort,
    private readonly hashService: HashServicePort,
  ) {}

  async execute(command: RegisterCommand): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      throw new UserAlreadyExistsException(command.email);
    }

    const passwordHash = await this.hashService.hash(command.password);
    const userId = randomUUID();

    const user = User.create(
      userId,
      command.email,
      passwordHash,
      command.name,
    );

    return this.userRepository.save(user);
  }
}
