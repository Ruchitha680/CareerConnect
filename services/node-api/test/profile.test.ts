import request from "supertest";
import { loadEnv } from "../src/config/env";
import { ADMIN_ID, asUser, makeTestApp, OTHER_USER_ID, USER_ID } from "./support/app";
import { makeProfile, InMemoryProfileRepository } from "./support/in-memory-profile-repository";

const validPatch = {
  headline: "Senior backend developer",
  summary: "Java, Spring and Node",
  location: "Remote",
  yearsExperience: 6,
  desiredSalaryMin: 1000000,
  desiredSalaryMax: 1800000,
  skills: ["Java", "Node", "SQL"],
};

describe("profile routes", () => {
  it("returns the signed-in user's profile", async () => {
    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set(await asUser(USER_ID))
      .expect(200);

    expect(response.body.userId).toBe(USER_ID);
    expect(response.body.headline).toBe("Backend developer");
    expect(response.body.skills).toEqual(["Java", "SQL"]);
    expect(response.body.desiredSalaryMax).toBe(1400000);
  });

  it("requires an identity", async () => {
    const response = await request(makeTestApp()).get(`/api/profiles/${USER_ID}`).expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("denies another user's profile", async () => {
    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set(await asUser(OTHER_USER_ID))
      .expect(403);

    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("lets an admin read another user's profile", async () => {
    const response = await request(makeTestApp())
      .get(`/api/profiles/${USER_ID}`)
      .set(await asUser(ADMIN_ID, ["ADMIN"]))
      .expect(200);

    expect(response.body.userId).toBe(USER_ID);
  });

  it("returns 404 when the profile does not exist", async () => {
    const missingId = "20000000-0000-4000-8000-000000000009";
    const response = await request(makeTestApp())
      .get(`/api/profiles/${missingId}`)
      .set(await asUser(missingId))
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("validates the update body", async () => {
    const response = await request(makeTestApp())
      .put(`/api/profiles/${USER_ID}`)
      .set(await asUser(USER_ID))
      .send({ ...validPatch, yearsExperience: -1, unknownField: "x" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.details.fieldErrors.yearsExperience).toBeDefined();
  });

  it("rejects a minimum salary above the maximum", async () => {
    const response = await request(makeTestApp())
      .put(`/api/profiles/${USER_ID}`)
      .set(await asUser(USER_ID))
      .send({ ...validPatch, desiredSalaryMin: 5000000 })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("updates the profile through the service and repository", async () => {
    const repository = new InMemoryProfileRepository([makeProfile(USER_ID)]);
    const response = await request(makeTestApp(repository))
      .put(`/api/profiles/${USER_ID}`)
      .set(await asUser(USER_ID))
      .send(validPatch)
      .expect(200);

    expect(response.body.headline).toBe(validPatch.headline);
    expect(response.body.skills).toEqual(validPatch.skills);
    await expect(repository.findById(USER_ID)).resolves.toMatchObject({
      yearsExperience: 6,
      links: {},
    });
  });
});

describe("environment configuration", () => {
  it("builds a database url from discrete postgres variables", () => {
    const env = loadEnv({
      POSTGRES_HOST: "db",
      POSTGRES_PORT: "5432",
      POSTGRES_DB: "careerconnect",
      POSTGRES_USER: "user",
      POSTGRES_PASSWORD: "p@ss word",
    });

    expect(env.databaseUrl).toBe("postgresql://user:p%40ss%20word@db:5432/careerconnect");
  });

  it("prefers an explicit DB_URL over the discrete postgres variables", () => {
    const env = loadEnv({ DB_URL: "postgresql://ruchitha@localhost:5432/careerconnect" });

    expect(env.databaseUrl).toBe("postgresql://ruchitha@localhost:5432/careerconnect");
  });

  it("rejects an invalid port", () => {
    expect(() => loadEnv({ NODE_API_PORT: "abc" })).toThrow();
  });
});
