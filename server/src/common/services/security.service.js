import { hash, verify } from "argon2";

export class SecurityService {
  async hash(text) {
    return await hash(text);
  }

  async verify(digest, password) {
    return await verify(digest, password);
  }
}

export const securityService = new SecurityService();
