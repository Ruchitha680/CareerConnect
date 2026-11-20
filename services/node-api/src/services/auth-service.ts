import { randomUUID } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/app-error";
import type { AuthUser } from "../models/auth";
import type { Role } from "../models/profile";
import type { AuthRepository } from "../repositories/auth-repository";
import type { TokenService } from "../security/token-service";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: Role;
}

export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly tokens: TokenService,
  ) {}

  async register(input: RegisterInput): Promise<{ user: AuthUser; verificationToken?: string }> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.repository.findUserByEmail(email);
    if (existing) {
      throw new ConflictError("Email is already registered");
    }

    const passwordHash = await hash(input.password);
    const user = await this.repository.createUser({
      email,
      fullName: input.fullName.trim(),
      role: input.role,
      passwordHash,
    });

    const verificationToken = this.tokens.newOpaqueToken();
    await this.repository.createEmailToken({
      userId: user.id,
      type: "VERIFY_EMAIL",
      tokenHash: this.tokens.hashToken(verificationToken),
      expiresAt: new Date(Date.now() + this.tokens.emailTokenLifetimeSeconds() * 1000),
    });

    return {
      user,
      ...(this.tokens.mayReturnEmailTokens() ? { verificationToken } : {}),
    };
  }

  async login(email: string, password: string): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const user = await this.repository.findUserByEmail(email.trim());
    const credentials = user ? await this.repository.findCredentials(user.id) : null;
    if (!user || !credentials || user.status !== "ACTIVE") {
      throw new UnauthorizedError("Invalid email or password");
    }
    if (credentials.lockedUntil && credentials.lockedUntil.getTime() > Date.now()) {
      throw new UnauthorizedError("Account is temporarily locked");
    }

    const valid = await verify(credentials.passwordHash, password);
    if (!valid) {
      const attempts = credentials.failedLoginAttempts + 1;
      const lockedUntil =
        attempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null;
      await this.repository.recordFailedLogin(user.id, attempts, lockedUntil);
      throw new UnauthorizedError("Invalid email or password");
    }

    return { user, tokens: await this.issueTokens(user) };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const tokenHash = this.tokens.hashToken(refreshToken);
    const record = await this.repository.findRefreshToken(tokenHash);
    if (!record) {
      throw new UnauthorizedError("Invalid refresh token");
    }
    if (record.revokedAt) {
      await this.repository.revokeRefreshFamily(record.familyId);
      throw new UnauthorizedError("Refresh token reuse detected");
    }
    if (record.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedError("Refresh token has expired");
    }

    const user = await this.repository.findUserById(record.userId);
    if (!user || user.status !== "ACTIVE") {
      throw new UnauthorizedError("Account is no longer active");
    }

    await this.repository.revokeRefreshToken(record.id);
    return this.issueTokens(user, record.familyId);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }
    const record = await this.repository.findRefreshToken(this.tokens.hashToken(refreshToken));
    if (record) {
      await this.repository.revokeRefreshFamily(record.familyId);
    }
  }

  async verifyEmail(token: string): Promise<void> {
    const userId = await this.repository.consumeEmailToken(
      this.tokens.hashToken(token),
      "VERIFY_EMAIL",
    );
    if (!userId) {
      throw new BadRequestError("Verification token is invalid or expired");
    }
    await this.repository.markEmailVerified(userId);
  }

  async requestPasswordReset(email: string): Promise<{ token?: string }> {
    const user = await this.repository.findUserByEmail(email.trim());
    if (!user) {
      return {};
    }
    const token = this.tokens.newOpaqueToken();
    await this.repository.createEmailToken({
      userId: user.id,
      type: "RESET_PASSWORD",
      tokenHash: this.tokens.hashToken(token),
      expiresAt: new Date(Date.now() + this.tokens.emailTokenLifetimeSeconds() * 1000),
    });
    return this.tokens.mayReturnEmailTokens() ? { token } : {};
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const userId = await this.repository.consumeEmailToken(
      this.tokens.hashToken(token),
      "RESET_PASSWORD",
    );
    if (!userId) {
      throw new BadRequestError("Reset token is invalid or expired");
    }
    await this.repository.setPassword(userId, await hash(newPassword));
    await this.repository.revokeAllRefreshTokens(userId);
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return user;
  }

  private async issueTokens(user: AuthUser, familyId: string = randomUUID()): Promise<AuthTokens> {
    const access = await this.tokens.signAccessToken({
      userId: user.id,
      email: user.email,
      roles: [user.role],
    });
    const refreshToken = this.tokens.newOpaqueToken();
    const refreshExpiresIn = this.tokens.refreshTokenLifetimeSeconds();

    await this.repository.createRefreshToken({
      userId: user.id,
      familyId,
      tokenHash: this.tokens.hashToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshExpiresIn * 1000),
    });

    return {
      accessToken: access.token,
      refreshToken,
      expiresIn: access.expiresIn,
      refreshExpiresIn,
    };
  }
}
