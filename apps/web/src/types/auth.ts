import type { Role } from "@careerconnect/shared-types";

export type SessionStatus = "loading" | "authenticated" | "anonymous";

export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  emailVerified: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  expiresIn: number;
}

export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: Role;
}

export interface RegisterResponse {
  user: AuthUser;
  verificationToken?: string;
}

export interface ForgotPasswordResponse {
  token?: string;
}
