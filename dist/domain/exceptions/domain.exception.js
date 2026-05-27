"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserNotFoundException = exports.InvalidCredentialsException = exports.UserAlreadyExistsException = exports.DomainException = void 0;
class DomainException extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.DomainException = DomainException;
class UserAlreadyExistsException extends DomainException {
    constructor(email) {
        super(`User with email "${email}" already exists.`);
    }
}
exports.UserAlreadyExistsException = UserAlreadyExistsException;
class InvalidCredentialsException extends DomainException {
    constructor() {
        super('Invalid email or password.');
    }
}
exports.InvalidCredentialsException = InvalidCredentialsException;
class UserNotFoundException extends DomainException {
    constructor(id) {
        super(`User with id "${id}" was not found.`);
    }
}
exports.UserNotFoundException = UserNotFoundException;
//# sourceMappingURL=domain.exception.js.map