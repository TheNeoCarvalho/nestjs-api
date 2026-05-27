"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginUseCaseImpl = void 0;
const domain_exception_1 = require("../../domain/exceptions/domain.exception");
class LoginUseCaseImpl {
    userRepository;
    hashService;
    tokenService;
    constructor(userRepository, hashService, tokenService) {
        this.userRepository = userRepository;
        this.hashService = hashService;
        this.tokenService = tokenService;
    }
    async execute(command) {
        const user = await this.userRepository.findByEmail(command.email);
        if (!user) {
            throw new domain_exception_1.InvalidCredentialsException();
        }
        const isPasswordValid = await this.hashService.compare(command.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new domain_exception_1.InvalidCredentialsException();
        }
        const accessToken = await this.tokenService.generate({
            sub: user.id,
            email: user.email,
        });
        return {
            accessToken,
            user,
        };
    }
}
exports.LoginUseCaseImpl = LoginUseCaseImpl;
//# sourceMappingURL=login.use-case.impl.js.map