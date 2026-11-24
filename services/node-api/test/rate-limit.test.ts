import express from "express";
import pino from "pino";
import request from "supertest";
import { createApp } from "../src/app";
import { loadEnv } from "../src/config/env";
import { errorHandler } from "../src/middleware/error-handler";
import { rateLimit } from "../src/middleware/rate-limit";
import type { AiService } from "../src/services/ai-service";
import { asUser, testTokens, USER_ID } from "./support/app";
import { InMemoryAuthRepository } from "./support/in-memory-auth-repository";
import { InMemoryProfileRepository } from "./support/in-memory-profile-repository";

const logger = pino({ level: "silent" });

describe("rate limiter", () => {
  it("returns 429 with Retry-After when the limit is exceeded", async () => {
    const app = express();
    app.get("/limited", rateLimit({ max: 2, windowMs: 60_000 }), (_req, res) => {
      res.json({ ok: true });
    });
    app.use(errorHandler(logger));

    await request(app).get("/limited").expect(200);
    await request(app).get("/limited").expect(200);
    const response = await request(app).get("/limited").expect(429);

    expect(response.body.error.code).toBe("RATE_LIMITED");
    expect(Number(response.headers["retry-after"])).toBeGreaterThan(0);
  });

  it("limits AI routes separately from authentication routes", async () => {
    const app = createApp({
      env: loadEnv({ NODE_ENV: "test", RATE_LIMIT_MAX: "1" }),
      logger,
      profileRepository: new InMemoryProfileRepository(),
      authRepository: new InMemoryAuthRepository(),
      tokenService: testTokens,
      aiService: {
        uploadLimit: 1024,
        listResumes: jest.fn(async () => []),
      } as unknown as AiService,
    });
    const headers = await asUser(USER_ID);

    await request(app).get("/api/resumes").set(headers).expect(200);
    const response = await request(app).get("/api/resumes").set(headers).expect(429);

    expect(response.body.error.code).toBe("RATE_LIMITED");
  });
});
