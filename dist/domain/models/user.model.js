"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
class User {
    id;
    email;
    passwordHash;
    name;
    createdAt;
    constructor(id, email, passwordHash, name, createdAt) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.name = name;
        this.createdAt = createdAt;
    }
    static create(id, email, passwordHash, name) {
        return new User(id, email, passwordHash, name, new Date());
    }
}
exports.User = User;
//# sourceMappingURL=user.model.js.map