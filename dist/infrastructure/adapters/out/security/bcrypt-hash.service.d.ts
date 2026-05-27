import { HashServicePort } from '../../../../application/ports/out/hash-service.port';
export declare class BcryptHashService implements HashServicePort {
    private readonly saltRounds;
    hash(value: string): Promise<string>;
    compare(value: string, hash: string): Promise<boolean>;
}
