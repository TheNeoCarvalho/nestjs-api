export declare class User {
    readonly id: string;
    readonly email: string;
    readonly passwordHash: string;
    readonly name: string;
    readonly createdAt: Date;
    constructor(id: string, email: string, passwordHash: string, name: string, createdAt: Date);
    static create(id: string, email: string, passwordHash: string, name: string): User;
}
