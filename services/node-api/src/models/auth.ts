import type { Role } from "./profile";

export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type EmailTokenType = "VERIFY_EMAIL" | "RESET_PASSWORD";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  emailVerified: boolean;
}

export interface CredentialRecord {
  userId: string;
  passwordHash: string;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
}

export interface NewUser {
  email: string;
  fullName: string;
  role: Role;
  passwordHash: string;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface EmailTokenRecord {
  id: string;
  userId: string;
  type: EmailTokenType;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}
