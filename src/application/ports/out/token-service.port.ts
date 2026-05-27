export interface TokenPayload {
  sub: string;
  email: string;
}

export abstract class TokenServicePort {
  abstract generate(payload: TokenPayload): Promise<string>;
  abstract verify(token: string): Promise<TokenPayload>;
}
