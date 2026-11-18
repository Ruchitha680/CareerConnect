import type { Request, Response } from "express";
import type { AuthTokens, AuthService } from "../services/auth-service";
import type { Env } from "../config/env";
import { asyncHandler } from "../utils/async-handler";

function refreshFrom(req: Request): string | undefined {
  const body = req.body as { refreshToken?: unknown } | undefined;
  if (body && typeof body.refreshToken === "string") {
    return body.refreshToken;
  }
  const cookies = req.cookies as Record<string, string> | undefined;
  return cookies?.refresh_token;
}

function setRefreshCookie(res: Response, env: Env, tokens: AuthTokens): void {
  res.cookie("refresh_token", tokens.refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: tokens.refreshExpiresIn * 1000,
  });
}

export function authController(service: AuthService, env: Env) {
  const register = asyncHandler(async (req, res) => {
    const result = await service.register(req.body);
    res.status(201).json(result);
  });

  const verifyEmail = asyncHandler(async (req, res) => {
    await service.verifyEmail(req.body.token);
    res.status(204).end();
  });

  const login = asyncHandler(async (req, res) => {
    const { user, tokens } = await service.login(req.body.email, req.body.password);
    setRefreshCookie(res, env, tokens);
    res.json({ user, accessToken: tokens.accessToken, expiresIn: tokens.expiresIn });
  });

  const refresh = asyncHandler(async (req, res) => {
    const tokens = await service.refresh(refreshFrom(req) ?? "");
    setRefreshCookie(res, env, tokens);
    res.json({ accessToken: tokens.accessToken, expiresIn: tokens.expiresIn });
  });

  const logout = asyncHandler(async (req, res) => {
    await service.logout(refreshFrom(req));
    res.clearCookie("refresh_token", { path: "/api/auth" });
    res.status(204).end();
  });

  const forgotPassword = asyncHandler(async (req, res) => {
    const result = await service.requestPasswordReset(req.body.email);
    res.status(202).json(result);
  });

  const resetPassword = asyncHandler(async (req, res) => {
    await service.resetPassword(req.body.token, req.body.password);
    res.status(204).end();
  });

  const me = asyncHandler(async (req, res) => {
    res.json(await service.me(req.identity!.userId));
  });

  return { register, verifyEmail, login, refresh, logout, forgotPassword, resetPassword, me };
}
