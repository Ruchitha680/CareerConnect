import { hash } from "@node-rs/argon2";
import request, { type Response } from "supertest";
import { InMemoryAuthRepository } from "./support/in-memory-auth-repository";
import { asUser, makeTestApp, seedUsers, testTokens, USER_ID } from "./support/app";

const PASSWORD = "StrongPassword123!";

function refreshCookie(response: Response): string {
  const cookie = response.headers["set-cookie"]?.[0] as string | undefined;
  expect(cookie).toBeDefined();
  const value = cookie?.split(";")[0]?.split("=")[1];
  expect(value).toBeDefined();
  return value as string;
}

async function repositoryWithPassword() {
  const repository = new InMemoryAuthRepository(seedUsers());
  repository.credentials.set(USER_ID, {
    userId: USER_ID,
    passwordHash: await hash(PASSWORD),
    failedLoginAttempts: 0,
    lockedUntil: null,
  });
  return repository;
}

describe("authentication endpoints", () => {
  it("publishes only public JWKS keys", async () => {
    const response = await request(makeTestApp()).get("/.well-known/jwks.json").expect(200);

    expect(response.body.keys).toHaveLength(1);
    expect(response.body.keys[0]).toMatchObject({ alg: "RS256", use: "sig" });
    expect(response.body.keys[0]).not.toHaveProperty("d");
  });

  it("registers a user with a hashed password and verification token", async () => {
    const repository = new InMemoryAuthRepository();
    const response = await request(makeTestApp(undefined, repository))
      .post("/api/auth/register")
      .send({
        email: "New.Seeker@Example.com",
        password: PASSWORD,
        fullName: "New Seeker",
        role: "JOB_SEEKER",
      })
      .expect(201);

    expect(response.body.user.email).toBe("new.seeker@example.com");
    expect(response.body.verificationToken).toEqual(expect.any(String));
    const credential = [...repository.credentials.values()][0];
    expect(credential?.passwordHash).toMatch(/^\$argon2id\$/);
    expect(credential?.passwordHash).not.toContain(PASSWORD);
  });

  it("rejects duplicate email and weak passwords", async () => {
    const app = makeTestApp(undefined, await repositoryWithPassword());

    await request(app)
      .post("/api/auth/register")
      .send({
        email: "seeker@careerconnect.local",
        password: PASSWORD,
        fullName: "Other",
        role: "JOB_SEEKER",
      })
      .expect(409);

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "new@example.com",
        password: "short",
        fullName: "New User",
        role: "JOB_SEEKER",
      })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("logs in, sets an httpOnly refresh cookie and verifies the access token", async () => {
    const response = await request(makeTestApp(undefined, await repositoryWithPassword()))
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: PASSWORD })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.headers["set-cookie"]?.[0]).toContain("HttpOnly");
    expect(response.headers["set-cookie"]?.[0]).toContain("Path=/api/auth");
    expect(refreshCookie(response)).toEqual(expect.any(String));
    await expect(testTokens.verifyAccessToken(response.body.accessToken)).resolves.toMatchObject({
      userId: USER_ID,
      roles: ["JOB_SEEKER"],
    });
  });

  it("rejects a wrong password", async () => {
    const response = await request(makeTestApp(undefined, await repositoryWithPassword()))
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: "WrongPassword123!" })
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("rotates refresh tokens and detects reuse", async () => {
    const app = makeTestApp(undefined, await repositoryWithPassword());
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: PASSWORD })
      .expect(200);
    const firstRefresh = refreshCookie(login);

    const rotated = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: firstRefresh })
      .expect(200);
    expect(rotated.body.accessToken).toEqual(expect.any(String));

    const reuse = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: firstRefresh })
      .expect(401);
    expect(reuse.body.error.code).toBe("UNAUTHENTICATED");
    await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken: refreshCookie(rotated) })
      .expect(401);
  });

  it("logs out and revokes the session family", async () => {
    const app = makeTestApp(undefined, await repositoryWithPassword());
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: PASSWORD })
      .expect(200);
    const refreshToken = refreshCookie(login);

    await request(app)
      .post("/api/auth/logout")
      .set(await asUser(USER_ID))
      .send({ refreshToken })
      .expect(204);

    await request(app).post("/api/auth/refresh").send({ refreshToken }).expect(401);
  });

  it("verifies an email token only once", async () => {
    const repository = new InMemoryAuthRepository();
    const app = makeTestApp(undefined, repository);
    const registration = await request(app)
      .post("/api/auth/register")
      .send({
        email: "verify@example.com",
        password: PASSWORD,
        fullName: "Verify User",
        role: "JOB_SEEKER",
      })
      .expect(201);
    const token = registration.body.verificationToken;

    await request(app).post("/api/auth/verify-email").send({ token }).expect(204);
    await request(app).post("/api/auth/verify-email").send({ token }).expect(400);
    expect((await repository.findUserByEmail("verify@example.com"))?.emailVerified).toBe(true);
  });

  it("resets a password and revokes existing sessions", async () => {
    const repository = await repositoryWithPassword();
    const app = makeTestApp(undefined, repository);
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: PASSWORD })
      .expect(200);
    const oldRefresh = refreshCookie(login);

    const forgot = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "seeker@careerconnect.local" })
      .expect(202);
    await request(app)
      .post("/api/auth/reset-password")
      .send({ token: forgot.body.token, password: "AnotherStrong123!" })
      .expect(204);

    await request(app)
      .post("/api/auth/login")
      .send({ email: "seeker@careerconnect.local", password: "AnotherStrong123!" })
      .expect(200);
    await request(app).post("/api/auth/refresh").send({ refreshToken: oldRefresh }).expect(401);
  });

  it("returns the signed-in user from /api/auth/me", async () => {
    const response = await request(makeTestApp(undefined, await repositoryWithPassword()))
      .get("/api/auth/me")
      .set(await asUser(USER_ID))
      .expect(200);

    expect(response.body.email).toBe("seeker@careerconnect.local");
  });
});
