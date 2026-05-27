import { LoginUseCase } from '../../../../../application/ports/in/login.use-case';
import { RegisterUseCase } from '../../../../../application/ports/in/register.use-case';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
export declare class AuthController {
    private readonly registerUseCase;
    private readonly loginUseCase;
    constructor(registerUseCase: RegisterUseCase, loginUseCase: LoginUseCase);
    register(registerDto: RegisterDto): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: Date;
    }>;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            createdAt: Date;
        };
    }>;
    getProfile(user: any): Promise<any>;
}
