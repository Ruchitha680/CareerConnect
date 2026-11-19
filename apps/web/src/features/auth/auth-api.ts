import { apiFetch } from "../../lib/api";
import type {
  AuthUser,
  ForgotPasswordResponse,
  LoginResponse,
  RefreshResponse,
  RegisterInput,
  RegisterResponse,
} from "../../types/auth";

export function login(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function refreshSession(): Promise<RefreshResponse> {
  return apiFetch<RefreshResponse>("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function register(input: RegisterInput): Promise<RegisterResponse> {
  return apiFetch<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function verifyEmail(token: string): Promise<void> {
  return apiFetch<void>("/api/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function forgotPassword(email: string): Promise<ForgotPasswordResponse> {
  return apiFetch<ForgotPasswordResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, password: string): Promise<void> {
  return apiFetch<void>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export function logout(accessToken: string): Promise<void> {
  return apiFetch<void>("/api/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
