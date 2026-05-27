"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterUseCaseImpl = void 0;
const crypto_1 = require("crypto");
const domain_exception_1 = require("../../domain/exceptions/domain.exception");
const user_model_1 = require("../../domain/models/user.model");
class RegisterUseCaseImpl {
    userRepository;
    hashService;
    constructor(userRepository, hashService) {
        this.userRepository = userRepository;
        this.hashService = hashService;
    }
    async execute(command) {
        const existingUser = await this.userRepository.findByEmail(command.email);
        if (existingUser) {
            throw new domain_exception_1.UserAlreadyExistsException(command.email);
        }
        const passwordHash = await this.hashService.hash(command.password);
        const userId = (0, crypto_1.randomUUID)();
        const user = user_model_1.User.create(userId, command.email, passwordHash, command.name);
        return this.userRepository.save(user);
    }
}
exports.RegisterUseCaseImpl = RegisterUseCaseImpl;
//# sourceMappingURL=register.use-case.impl.js.map