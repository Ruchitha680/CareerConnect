import { ApiRequestError, apiFetch, errorMessage } from "../src/lib/api";
import { fakeResponse } from "./fixtures";

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("apiFetch", () => {
  test("sends JSON headers and the bearer token", async () => {
    const fetchMock = mockFetch(fakeResponse({ ok: true }));

    await apiFetch("/api/test", { accessToken: "access-1", method: "POST", body: "{}" });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/api/test",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer access-1",
        }),
      }),
    );
  });

  test("uses the Java base URL when provided", async () => {
    const fetchMock = mockFetch(fakeResponse({ content: [] }));

    await apiFetch("/api/jobs", { baseUrl: "http://localhost:8081" });

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/jobs");
  });

  test("does not set JSON content type for form data", async () => {
    const fetchMock = mockFetch(fakeResponse({ id: "resume-1" }));
    const form = new FormData();

    await apiFetch("/api/resumes/analyse", { method: "POST", body: form });

    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
    expect(headers["Content-Type"]).toBeUndefined();
  });

  test("maps upstream error bodies to ApiRequestError", async () => {
    mockFetch(fakeResponse({ error: { code: "VALIDATION_ERROR", message: "Invalid input" } }, 400));

    await expect(apiFetch("/api/test")).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      status: 400,
    });
    await expect(apiFetch("/api/test")).rejects.toBeInstanceOf(ApiRequestError);
  });

  test("uses a fallback message for empty error bodies", async () => {
    mockFetch(fakeResponse(null, 500));

    await expect(apiFetch("/api/test")).rejects.toMatchObject({
      code: "REQUEST_FAILED",
      message: "Request failed with status 500",
    });
  });

  test("returns undefined for 204 responses", async () => {
    mockFetch(fakeResponse(null, 204));
    await expect(apiFetch("/api/test")).resolves.toBeUndefined();
  });
});

describe("errorMessage", () => {
  test("uses the error message when available", () => {
    expect(errorMessage(new Error("Bad request"))).toBe("Bad request");
  });

  test("falls back for unknown errors", () => {
    expect(errorMessage(null)).toBe("Something went wrong. Please try again.");
  });
});
