import request from "supertest";
import { makeTestApp } from "./support/app";

describe("health and error middleware", () => {
  const app = makeTestApp();

  it("reports health with a correlation id", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.service).toBe("node-api");
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(response.headers["x-request-id"]).toEqual(expect.any(String));
  });

  it("returns a structured 404 for unknown routes", async () => {
    const response = await request(app).get("/does-not-exist").expect(404);

    expect(response.body.error.code).toBe("ROUTE_NOT_FOUND");
    expect(response.body.error.message).toBe("Route not found");
    expect(response.body.error.requestId).toEqual(expect.any(String));
  });

  it("rejects malformed JSON without leaking internals", async () => {
    const response = await request(app)
      .put("/api/profiles/10000000-0000-4000-8000-000000000001")
      .set("X-Dev-User-Id", "10000000-0000-4000-8000-000000000001")
      .set("Content-Type", "application/json")
      .send("{not json")
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.stack).toBeUndefined();
  });
});
