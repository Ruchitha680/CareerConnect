import type {
  AuthUser,
  CredentialRecord,
  EmailTokenRecord,
  EmailTokenType,
  NewUser,
  RefreshTokenRecord,
} from "../models/auth";

export interface AuthRepository {
  findUserByEmail(email: string): Promise<AuthUser | null>;
  findUserById(userId: string): Promise<AuthUser | null>;
  findCredentials(userId: string): Promise<CredentialRecord | null>;
  createUser(input: NewUser): Promise<AuthUser>;
  setPassword(userId: string, passwordHash: string): Promise<void>;
  recordFailedLogin(userId: string, attempts: number, lockedUntil: Date | null): Promise<void>;
  markEmailVerified(userId: string): Promise<void>;
  createRefreshToken(record: Omit<RefreshTokenRecord, "id" | "revokedAt">): Promise<void>;
  findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(id: string): Promise<void>;
  revokeRefreshFamily(familyId: string): Promise<void>;
  revokeAllRefreshTokens(userId: string): Promise<void>;
  createEmailToken(record: Omit<EmailTokenRecord, "id" | "usedAt">): Promise<void>;
  consumeEmailToken(tokenHash: string, type: EmailTokenType): Promise<string | null>;
}
