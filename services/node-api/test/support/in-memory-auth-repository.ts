import { randomUUID } from "node:crypto";
import type {
  AuthUser,
  CredentialRecord,
  EmailTokenRecord,
  EmailTokenType,
  NewUser,
  RefreshTokenRecord,
} from "../../src/models/auth";
import type { AuthRepository } from "../../src/repositories/auth-repository";

export class InMemoryAuthRepository implements AuthRepository {
  readonly users = new Map<string, AuthUser>();
  readonly credentials = new Map<string, CredentialRecord>();
  readonly refreshTokens = new Map<string, RefreshTokenRecord>();
  readonly emailTokens = new Map<string, EmailTokenRecord>();

  constructor(users: AuthUser[] = []) {
    for (const user of users) {
      this.users.set(user.id, user);
    }
  }

  async findUserByEmail(email: string): Promise<AuthUser | null> {
    return (
      [...this.users.values()].find((user) => user.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }

  async findUserById(userId: string): Promise<AuthUser | null> {
    return this.users.get(userId) ?? null;
  }

  async findCredentials(userId: string): Promise<CredentialRecord | null> {
    return this.credentials.get(userId) ?? null;
  }

  async createUser(input: NewUser): Promise<AuthUser> {
    const user: AuthUser = {
      id: randomUUID(),
      email: input.email.toLowerCase(),
      fullName: input.fullName,
      role: input.role,
      status: "ACTIVE",
      emailVerified: false,
    };
    this.users.set(user.id, user);
    this.credentials.set(user.id, {
      userId: user.id,
      passwordHash: input.passwordHash,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    return user;
  }

  async setPassword(userId: string, passwordHash: string): Promise<void> {
    const credential = this.credentials.get(userId);
    if (credential) {
      credential.passwordHash = passwordHash;
      credential.failedLoginAttempts = 0;
      credential.lockedUntil = null;
    }
  }

  async recordFailedLogin(
    userId: string,
    attempts: number,
    lockedUntil: Date | null,
  ): Promise<void> {
    const credential = this.credentials.get(userId);
    if (credential) {
      credential.failedLoginAttempts = attempts;
      credential.lockedUntil = lockedUntil;
    }
  }

  async markEmailVerified(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.emailVerified = true;
    }
  }

  async createRefreshToken(record: Omit<RefreshTokenRecord, "id" | "revokedAt">): Promise<void> {
    const token: RefreshTokenRecord = { ...record, id: randomUUID(), revokedAt: null };
    this.refreshTokens.set(token.tokenHash, token);
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.refreshTokens.get(tokenHash) ?? null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.id === id) {
        token.revokedAt = new Date();
      }
    }
  }

  async revokeRefreshFamily(familyId: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.familyId === familyId) {
        token.revokedAt = new Date();
      }
    }
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.userId === userId) {
        token.revokedAt = new Date();
      }
    }
  }

  async createEmailToken(record: Omit<EmailTokenRecord, "id" | "usedAt">): Promise<void> {
    const token: EmailTokenRecord = { ...record, id: randomUUID(), usedAt: null };
    this.emailTokens.set(`${token.type}:${token.tokenHash}`, token);
  }

  async consumeEmailToken(tokenHash: string, type: EmailTokenType): Promise<string | null> {
    const key = `${type}:${tokenHash}`;
    const token = this.emailTokens.get(key);
    if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now()) {
      return null;
    }
    token.usedAt = new Date();
    return token.userId;
  }
}
