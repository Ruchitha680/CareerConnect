import * as authApi from "../src/features/auth/auth-api";
import { ApiRequestError } from "../src/lib/api";

const originalFetch = global.fetch;

function fakeResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

beforeEach(() => {
  global.fetch = jest.fn();
});

afterAll(() => {
  global.fetch = originalFetch;
});

test("login posts credentials to the Node API", async () => {
  global.fetch = jest.fn().mockResolvedValue(fakeResponse({ accessToken: "jwt" }));

  await authApi.login("seeker@careerconnect.local", "StrongPassword123!");

  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:4000/api/auth/login",
    expect.objectContaining({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({
        email: "seeker@careerconnect.local",
        password: "StrongPassword123!",
      }),
    }),
  );
});

test("me sends the bearer token", async () => {
  global.fetch = jest.fn().mockResolvedValue(fakeResponse({ id: "user-1" }));

  const user = await authApi.getCurrentUser("jwt-token");

  expect(user).toEqual({ id: "user-1" });
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:4000/api/auth/me",
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer jwt-token" }),
    }),
  );
});

test("API errors keep the server code and message", async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValue(
      fakeResponse({ error: { code: "UNAUTHORIZED", message: "Invalid email or password" } }, 401),
    );

  await expect(authApi.login("bad@example.com", "wrong")).rejects.toMatchObject({
    name: "ApiRequestError",
    code: "UNAUTHORIZED",
    message: "Invalid email or password",
    status: 401,
  } satisfies Partial<ApiRequestError>);
});
