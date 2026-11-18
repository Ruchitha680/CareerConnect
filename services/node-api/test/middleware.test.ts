import type { ErrorRequestHandler, RequestHandler } from "express";
import express from "express";
import pino from "pino";
import request from "supertest";
import { errorHandler } from "../src/middleware/error-handler";
import { requireIdentity } from "../src/middleware/require-identity";
import { requireRole } from "../src/middleware/require-role";
import { GeneratedKeyProvider } from "../src/security/keys";
import { TokenService } from "../src/security/token-service";
import { createApp } from "../src/app";
import { asUser, makeTestApp, testEnv, testTokens, USER_ID } from "./support/app";

const logger = pino({ level: "silent" });

describe("authentication middleware", () => {
  it("accepts a valid bearer token", async () => {
    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set(await asUser(USER_ID))
      .expect(200);

    expect(response.body.userId).toBe(USER_ID);
  });

  it("rejects a missing bearer token", async () => {
    const response = await request(makeTestApp()).get(`/api/profiles/${USER_ID}`).expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("rejects a malformed bearer token", async () => {
    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set("Authorization", "Bearer not-a-jwt")
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("rejects a token signed by a different key", async () => {
    const otherTokens = new TokenService(testEnv, new GeneratedKeyProvider());
    const { token } = await otherTokens.signAccessToken({
      userId: USER_ID,
      roles: ["JOB_SEEKER"],
      email: "attacker@example.com",
    });

    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});

describe("role middleware", () => {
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
    app.get("/admin", requireIdentity(testTokens), requireRole("ADMIN"), (_req, res) =>
      res.json({ ok: true }),
    );
    app.use(errorHandler(logger) as ErrorRequestHandler);

    const response = await request(app).get("/admin").expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});
