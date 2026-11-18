import type { ErrorRequestHandler, RequestHandler } from "express";
import express from "express";
import pino from "pino";
import request from "supertest";
import { loadEnv } from "../src/config/env";
import { errorHandler } from "../src/middleware/error-handler";
import { requireIdentity } from "../src/middleware/require-identity";
import { requireRole } from "../src/middleware/require-role";
import { createApp } from "../src/app";
import { USER_ID, asUser } from "./support/app";
import { makeProfile, InMemoryProfileRepository } from "./support/in-memory-profile-repository";

const logger = pino({ level: "silent" });

describe("authorization middleware", () => {
  it("blocks the development identity header in production", async () => {
    const env = loadEnv({ NODE_ENV: "production", DEV_AUTH_ENABLED: "true" });
    const app = createApp({
      env,
      logger,
      profileRepository: new InMemoryProfileRepository([makeProfile(USER_ID)]),
    });

    const response = await request(app)
      .get(`/api/profiles/${USER_ID}`)
      .set(asUser(USER_ID))
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("enforces roles separately from identity", async () => {
    const identify: RequestHandler = (req, _res, next) => {
      req.identity = { userId: USER_ID, roles: ["JOB_SEEKER"] };
      next();
    };
    const app = express();
    app.get("/admin", identify, requireRole("ADMIN"), (_req, res) => res.json({ ok: true }));
    app.use(errorHandler(logger) as ErrorRequestHandler);

    const response = await request(app).get("/admin").expect(403);

    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("requires an identity before checking roles", async () => {
    const app = express();
    app.get(
      "/admin",
      requireIdentity(loadEnv({ DEV_AUTH_ENABLED: "true" })),
      requireRole("ADMIN"),
      (_req, res) => res.json({ ok: true }),
    );
    app.use(errorHandler(logger) as ErrorRequestHandler);

    const response = await request(app).get("/admin").expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});
