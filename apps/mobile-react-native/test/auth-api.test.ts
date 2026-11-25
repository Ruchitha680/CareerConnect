import * as SecureStore from "expo-secure-store";
import { extractRefreshToken, login, logout, refreshSession } from "../src/features/auth/auth-api";
import { fakeResponse } from "./fixtures";

const secureStore = jest.mocked(SecureStore);

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

const user = {
  id: "user-1",
  email: "user@example.com",
  fullName: "User",
  role: "JOB_SEEKER",
  status: "ACTIVE",
  emailVerified: true,
};

describe("extractRefreshToken", () => {
  test("returns null when there is no cookie header", () => {
    expect(extractRefreshToken(null)).toBeNull();
  });

  test("reads the token from a cookie header", () => {
    expect(extractRefreshToken("refresh_token=abc%2D123; Path=/api/auth; HttpOnly")).toBe(
      "abc-123",
    );
  });

  test("uses the last refresh_token cookie", () => {
    expect(extractRefreshToken("refresh_token=old, refresh_token=new; Path=/api/auth")).toBe("new");
  });
});

describe("auth API", () => {
  test("login stores the refresh token from the response cookie", async () => {
    const fetchMock = mockFetch(
      fakeResponse({ user, accessToken: "access-1", expiresIn: 900 }, 200, {
        "set-cookie": "refresh_token=refresh-1; Path=/api/auth; HttpOnly",
      }),
    );

    await login("user@example.com", "password123");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:4000/api/auth/login");
    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      "careerconnect.refreshToken",
      "refresh-1",
    );
  });

  test("refresh sends the stored token in the request body and saves the rotated one", async () => {
    secureStore.getItemAsync.mockResolvedValueOnce("refresh-old");
    const fetchMock = mockFetch(
      fakeResponse({ accessToken: "access-2", expiresIn: 900 }, 200, {
        "set-cookie": "refresh_token=refresh-new; Path=/api/auth",
      }),
    );

    await refreshSession();

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ refreshToken: "refresh-old" });
    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      "careerconnect.refreshToken",
      "refresh-new",
    );
  });

  test("refresh fails clearly when no token is stored", async () => {
    secureStore.getItemAsync.mockResolvedValueOnce(null);

    await expect(refreshSession()).rejects.toMatchObject({
      code: "UNAUTHENTICATED",
      status: 401,
    });
  });

  test("logout clears the stored token even if the API call fails", async () => {
    mockFetch(fakeResponse({ error: { code: "REQUEST_FAILED", message: "Down" } }, 500));

    await expect(logout("access-1")).rejects.toBeDefined();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith("careerconnect.refreshToken");
  });
});
