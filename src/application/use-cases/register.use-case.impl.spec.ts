import { UserAlreadyExistsException } from '../../domain/exceptions/domain.exception';
import { User } from '../../domain/models/user.model';
import { HashServicePort } from '../ports/out/hash-service.port';
import { UserRepositoryPort } from '../ports/out/user-repository.port';
import { RegisterUseCaseImpl } from './register.use-case.impl';

describe('RegisterUseCaseImpl', () => {
  let useCase: RegisterUseCaseImpl;
  let userRepositoryMock: jest.Mocked<UserRepositoryPort>;
  let hashServiceMock: jest.Mocked<HashServicePort>;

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

    useCase = new RegisterUseCaseImpl(userRepositoryMock, hashServiceMock);
  });

  it('deve registrar um novo usuário com sucesso', async () => {
    const command = {
      email: 'test@example.com',
      password: 'password123',
      name: 'John Doe',
    };

    userRepositoryMock.findByEmail.mockResolvedValue(null);
    hashServiceMock.hash.mockResolvedValue('hashed_password');
    userRepositoryMock.save.mockImplementation(async (user) => user);

    const result = await useCase.execute(command);

    expect(result).toBeDefined();
    expect(result.email).toBe(command.email);
    expect(result.passwordHash).toBe('hashed_password');
    expect(result.name).toBe(command.name);
    expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(command.email);
    expect(hashServiceMock.hash).toHaveBeenCalledWith(command.password);
    expect(userRepositoryMock.save).toHaveBeenCalled();
  });

  it('deve lançar UserAlreadyExistsException se o e-mail já existir', async () => {
    const command = {
      email: 'test@example.com',
      password: 'password123',
      name: 'John Doe',
    };

    const existingUser = User.create('id-123', command.email, 'existing_hash', command.name);
    userRepositoryMock.findByEmail.mockResolvedValue(existingUser);

    await expect(useCase.execute(command)).rejects.toThrow(UserAlreadyExistsException);
    expect(userRepositoryMock.save).not.toHaveBeenCalled();
  });
});
