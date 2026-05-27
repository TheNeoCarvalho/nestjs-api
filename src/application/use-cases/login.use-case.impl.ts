import { InvalidCredentialsException } from '../../domain/exceptions/domain.exception';
import { AuthResponse, LoginCommand, LoginUseCase } from '../ports/in/login.use-case';
import { HashServicePort } from '../ports/out/hash-service.port';
import { TokenServicePort } from '../ports/out/token-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';

export class LoginUseCaseImpl implements LoginUseCase {
  constructor(
    private readonly userRepository: UserRepositoryPort,
    private readonly hashService: HashServicePort,
    private readonly tokenService: TokenServicePort,
  ) {}

  async execute(command: LoginCommand): Promise<AuthResponse> {
    const user = await this.userRepository.findByEmail(command.email);
    if (!user) {
      throw new InvalidCredentialsException();
    }

    const isPasswordValid = await this.hashService.compare(
      command.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new InvalidCredentialsException();
    }

    const accessToken = await this.tokenService.generate({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user,
    };
  }
}
