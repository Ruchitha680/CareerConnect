import type { Express } from "express";
import pino from "pino";
import { createApp } from "../../src/app";
import { loadEnv } from "../../src/config/env";
import type { ProfileRepository } from "../../src/repositories/profile-repository";
import { InMemoryProfileRepository, makeProfile } from "./in-memory-profile-repository";

export const USER_ID = "10000000-0000-4000-8000-000000000001";
export const OTHER_USER_ID = "10000000-0000-4000-8000-000000000002";
export const ADMIN_ID = "10000000-0000-4000-8000-000000000003";

export function makeTestApp(
  repository: ProfileRepository = new InMemoryProfileRepository([makeProfile(USER_ID)]),
): Express {
  const env = loadEnv({
    NODE_ENV: "test",
    DEV_AUTH_ENABLED: "true",
    WEB_ORIGIN: "http://localhost:5173",
  });

  return createApp({ env, logger: pino({ level: "silent" }), profileRepository: repository });
}

export function asUser(userId: string, roles = "JOB_SEEKER") {
  return { "X-Dev-User-Id": userId, "X-Dev-Roles": roles };
}
