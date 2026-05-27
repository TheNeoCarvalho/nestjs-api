export interface TokenPayload {
    sub: string;
    email: string;
}
export declare abstract class TokenServicePort {
    abstract generate(payload: TokenPayload): Promise<string>;
    abstract verify(token: string): Promise<TokenPayload>;
}
