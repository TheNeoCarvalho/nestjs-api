import { User } from '../../../domain/models/user.model';
export interface RegisterCommand {
    email: string;
    password: string;
    name: string;
}
export declare abstract class RegisterUseCase {
    abstract execute(command: RegisterCommand): Promise<User>;
}
