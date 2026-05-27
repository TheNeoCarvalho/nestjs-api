export declare abstract class DomainException extends Error {
    constructor(message: string);
}
export declare class UserAlreadyExistsException extends DomainException {
    constructor(email: string);
}
export declare class InvalidCredentialsException extends DomainException {
    constructor();
}
export declare class UserNotFoundException extends DomainException {
    constructor(id: string);
}
