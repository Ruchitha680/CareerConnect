import { apiFetch, apiFetchBlob } from "../src/lib/api";

const originalFetch = global.fetch;

function fakeResponse(body: unknown, options: { blob?: Blob; status?: number } = {}): Response {
  const status = options.status ?? 200;
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    blob: async () => options.blob ?? new Blob([]),
  } as Response;
}

beforeEach(() => {
  global.fetch = jest.fn();
});

afterAll(() => {
  global.fetch = originalFetch;
});

function lastCall(): [string, RequestInit] {
  const calls = (global.fetch as jest.Mock).mock.calls;
  return calls[calls.length - 1] as [string, RequestInit];
}

test("FormData requests omit the JSON content type so the browser sets a boundary", async () => {
  (global.fetch as jest.Mock).mockResolvedValue(fakeResponse({ ok: true }));
  const form = new FormData();
  form.append("file", new Blob(["%PDF-1.4"]), "resume.pdf");

  await apiFetch("/api/resumes/analyse", { method: "POST", body: form });

  const [url, init] = lastCall();
  expect(url).toBe("http://localhost:4000/api/resumes/analyse");
  expect(init.body).toBe(form);
  expect((init.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
});

test("JSON requests still set the JSON content type and custom headers", async () => {
  (global.fetch as jest.Mock).mockResolvedValue(fakeResponse({ ok: true }));

  await apiFetch("/api/interviews/questions", {
    method: "POST",
    body: JSON.stringify({ category: "JAVA" }),
    headers: { Authorization: "Bearer token" },
  });

  const [, init] = lastCall();
  expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer token");
});

test("apiFetchBlob returns binary responses", async () => {
  const blob = new Blob(["%PDF-1.4"], { type: "application/pdf" });
  (global.fetch as jest.Mock).mockResolvedValue(fakeResponse(null, { blob }));

  await expect(apiFetchBlob("/api/resumes/analysis-1/file")).resolves.toBe(blob);
});
