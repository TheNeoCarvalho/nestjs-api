import { User } from '../../../domain/models/user.model';
import { RegisterDto } from '../../../infrastructure/adapters/in/web/dtos/register.dto';

export interface RegisterCommand {
  email: string;
  password: string;
  name: string;
}

export abstract class RegisterUseCase {
  abstract execute(command: RegisterCommand): Promise<User>;
}
