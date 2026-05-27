import { InvalidCredentialsException } from '../../domain/exceptions/domain.exception';
import { User } from '../../domain/models/user.model';
import { HashServicePort } from '../ports/out/hash-service.port';
import { TokenServicePort } from '../ports/out/token-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';
import { LoginUseCaseImpl } from './login.use-case.impl';

describe('LoginUseCaseImpl', () => {
  let useCase: LoginUseCaseImpl;
  let userRepositoryMock: jest.Mocked<UserRepositoryPort>;
  let hashServiceMock: jest.Mocked<HashServicePort>;
  let tokenServiceMock: jest.Mocked<TokenServicePort>;

  beforeEach(() => {
    userRepositoryMock = {
      save: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
    } as any;

    hashServiceMock = {
      hash: jest.fn(),
      compare: jest.fn(),
    } as any;

    tokenServiceMock = {
      generate: jest.fn(),
      verify: jest.fn(),
    } as any;

    useCase = new LoginUseCaseImpl(
      userRepositoryMock,
      hashServiceMock,
      tokenServiceMock,
    );
  });

  it('deve logar com sucesso e retornar token e usuário', async () => {
    const command = {
      email: 'test@example.com',
      password: 'password123',
    };

    const user = User.create('id-123', command.email, 'hashed_password', 'John Doe');
    userRepositoryMock.findByEmail.mockResolvedValue(user);
    hashServiceMock.compare.mockResolvedValue(true);
    tokenServiceMock.generate.mockResolvedValue('jwt_access_token');

    const result = await useCase.execute(command);

    expect(result).toBeDefined();
    expect(result.accessToken).toBe('jwt_access_token');
    expect(result.user).toBe(user);
    expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(command.email);
    expect(hashServiceMock.compare).toHaveBeenCalledWith(command.password, user.passwordHash);
    expect(tokenServiceMock.generate).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });
  });

  it('deve lançar InvalidCredentialsException se o usuário não for encontrado', async () => {
    const command = {
      email: 'nonexistent@example.com',
      password: 'password123',
    };

    userRepositoryMock.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute(command)).rejects.toThrow(InvalidCredentialsException);
    expect(hashServiceMock.compare).not.toHaveBeenCalled();
    expect(tokenServiceMock.generate).not.toHaveBeenCalled();
  });

  it('deve lançar InvalidCredentialsException se a senha for inválida', async () => {
    const command = {
      email: 'test@example.com',
      password: 'wrongpassword',
    };

    const user = User.create('id-123', command.email, 'hashed_password', 'John Doe');
    userRepositoryMock.findByEmail.mockResolvedValue(user);
    hashServiceMock.compare.mockResolvedValue(false);

    await expect(useCase.execute(command)).rejects.toThrow(InvalidCredentialsException);
    expect(tokenServiceMock.generate).not.toHaveBeenCalled();
  });
});
