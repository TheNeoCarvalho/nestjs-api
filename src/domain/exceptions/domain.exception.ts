export abstract class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class UserAlreadyExistsException extends DomainException {
  constructor(email: string) {
    super(`User with email "${email}" already exists.`);
  }
}

export class InvalidCredentialsException extends DomainException {
  constructor() {
    super('Invalid email or password.');
  }
}

export class UserNotFoundException extends DomainException {
  constructor(id: string) {
    super(`User with id "${id}" was not found.`);
  }
}
