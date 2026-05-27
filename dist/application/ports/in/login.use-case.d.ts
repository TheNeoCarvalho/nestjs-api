import { User } from '../../../domain/models/user.model';
export interface LoginCommand {
    email: string;
    password: string;
}
export interface AuthResponse {
    accessToken: string;
    user: User;
}
export declare abstract class LoginUseCase {
    abstract execute(command: LoginCommand): Promise<AuthResponse>;
}
