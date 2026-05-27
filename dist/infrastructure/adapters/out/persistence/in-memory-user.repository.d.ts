import { User } from '../../../../domain/models/user.model';
import { UserRepositoryPort } from '../../../../application/ports/out/user-repository.port';
export declare class InMemoryUserRepository implements UserRepositoryPort {
    private readonly users;
    save(user: User): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
}
