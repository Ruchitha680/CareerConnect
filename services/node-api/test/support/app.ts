import type { Express } from "express";
import pino from "pino";
import { createApp } from "../../src/app";
import { loadEnv } from "../../src/config/env";
import type { AuthUser } from "../../src/models/auth";
import type { Role } from "../../src/models/profile";
import type { AuthRepository } from "../../src/repositories/auth-repository";
import type { ProfileRepository } from "../../src/repositories/profile-repository";
import { GeneratedKeyProvider } from "../../src/security/keys";
import { TokenService } from "../../src/security/token-service";
import { AiService } from "../../src/services/ai-service";
import { JavaService } from "../../src/services/java-service";
import type { NotificationService } from "../../src/services/notification-service";
import { InMemoryProfileRepository, makeProfile } from "./in-memory-profile-repository";
import { InMemoryAuthRepository } from "./in-memory-auth-repository";

export const USER_ID = "10000000-0000-4000-8000-000000000001";
export const OTHER_USER_ID = "10000000-0000-4000-8000-000000000002";
export const ADMIN_ID = "10000000-0000-4000-8000-000000000003";

export const testEnv = loadEnv({
  NODE_ENV: "test",
  WEB_ORIGIN: "http://localhost:5173",
  AUTH_RATE_LIMIT_MAX: "1000",
});

export const testTokens = new TokenService(testEnv, new GeneratedKeyProvider());

export function seedUsers(): AuthUser[] {
  return [
    {
      id: USER_ID,
      email: "seeker@careerconnect.local",
      fullName: "Asha Seeker",
      role: "JOB_SEEKER",
      status: "ACTIVE",
      emailVerified: true,
    },
    {
      id: ADMIN_ID,
      email: "admin@careerconnect.local",
      fullName: "Maya Admin",
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: true,
    },
  ];
}

export function makeTestApp(
  profileRepository: ProfileRepository = new InMemoryProfileRepository([makeProfile(USER_ID)]),
  authRepository: AuthRepository = new InMemoryAuthRepository(seedUsers()),
  javaService: JavaService = new JavaService(testEnv.JAVA_SERVICE_URL),
  aiService: AiService = new AiService(testEnv.AI_SERVICE_URL, testEnv.AI_UPLOAD_MAX_BYTES),
  notificationService?: NotificationService,
): Express {
  return createApp({
    env: testEnv,
    logger: pino({ level: "silent" }),
    profileRepository,
    authRepository,
    tokenService: testTokens,
    javaService,
    aiService,
    notificationService,
  });
}

export async function asUser(userId: string, roles: Role[] = ["JOB_SEEKER"]) {
  const { token } = await testTokens.signAccessToken({
    userId,
    roles,
    email: "seeker@careerconnect.local",
  });
  return { Authorization: `Bearer ${token}` };
}
