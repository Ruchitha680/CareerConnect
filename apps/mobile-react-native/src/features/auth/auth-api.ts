import { ApiRequestError, apiFetch, apiRequest } from "../../lib/api";
import { clearRefreshToken, readRefreshToken, saveRefreshToken } from "../../lib/secure-store";
import type {
  AuthUser,
  ForgotPasswordResponse,
  LoginResponse,
  RefreshResponse,
  RegisterInput,
  RegisterResponse,
} from "../../types/auth";

const COOKIE_NAME = "refresh_token";

export function extractRefreshToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter((part) => part.startsWith(`${COOKIE_NAME}=`));
  const last = parts.at(-1);
  if (!last) {
    return null;
  }
  return decodeURIComponent(last.slice(COOKIE_NAME.length + 1));
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const refreshToken = extractRefreshToken(response.headers.get("set-cookie"));
  if (refreshToken) {
    await saveRefreshToken(refreshToken);
  }
  return (await response.json()) as LoginResponse;
}

export async function refreshSession(): Promise<RefreshResponse> {
  const refreshToken = await readRefreshToken();
  if (!refreshToken) {
    throw new ApiRequestError("UNAUTHENTICATED", "No saved session", 401);
  }
  const response = await apiRequest("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  const rotated = extractRefreshToken(response.headers.get("set-cookie"));
  if (rotated) {
    await saveRefreshToken(rotated);
  }
  return (await response.json()) as RefreshResponse;
}

export function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return apiFetch<AuthUser>("/api/auth/me", { accessToken });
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

export async function logout(accessToken: string): Promise<void> {
  try {
    await apiFetch<void>("/api/auth/logout", { method: "POST", accessToken });
  } finally {
    await clearRefreshToken();
  }
}
