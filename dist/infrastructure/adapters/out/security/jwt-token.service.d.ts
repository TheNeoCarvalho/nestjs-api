import { JwtService } from '@nestjs/jwt';
import { TokenPayload, TokenServicePort } from '../../../../application/ports/out/token-service.port';
export declare class JwtTokenService implements TokenServicePort {
    private readonly jwtService;
    constructor(jwtService: JwtService);
    generate(payload: TokenPayload): Promise<string>;
    verify(token: string): Promise<TokenPayload>;
}
