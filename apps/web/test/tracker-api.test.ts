import * as trackerApi from "../src/features/tracker/tracker-api";

const originalFetch = global.fetch;

function fakeResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue(fakeResponse([]));
});

afterAll(() => {
  global.fetch = originalFetch;
});

function lastCall(): [string, RequestInit] {
  const calls = (global.fetch as jest.Mock).mock.calls;
  return calls[calls.length - 1] as [string, RequestInit];
}

test("applyToJob posts a real application payload", async () => {
  await trackerApi.applyToJob(
    {
      jobId: "job-1",
      seekerId: "user-1",
      resumeUrl: "https://example.com/resume.pdf",
      coverLetter: "Hello",
    },
    "jwt-token",
  );

  const [url, init] = lastCall();
  expect(url).toBe("http://localhost:8081/api/applications");
  expect(init.method).toBe("POST");
  expect(init.body).toBe(
    JSON.stringify({
      jobId: "job-1",
      seekerId: "user-1",
      resumeUrl: "https://example.com/resume.pdf",
      coverLetter: "Hello",
    }),
  );
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer jwt-token");
});

test("tracker reads and mutations use the Java routes", async () => {
  await trackerApi.listApplications("user-1", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:8081/api/applications/me?seekerId=user-1");

  await trackerApi.updateApplicationStatus("app-1", "INTERVIEW", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:8081/api/applications/app-1/status");
  expect(lastCall()[1].method).toBe("PATCH");
  expect(lastCall()[1].body).toBe(JSON.stringify({ status: "INTERVIEW" }));

  await trackerApi.addNote(
    "app-1",
    { authorId: "user-1", authorRole: "JOB_SEEKER", note: "Follow up" },
    "jwt-token",
  );
  expect(lastCall()[0]).toBe("http://localhost:8081/api/applications/app-1/notes");
  expect(lastCall()[1].method).toBe("POST");

  await trackerApi.listInterviews("user-1", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:8081/api/interviews/me?seekerId=user-1");

  await trackerApi.scheduleInterview(
    {
      applicationId: "app-1",
      scheduledAt: "2026-02-12T10:30:00.000Z",
      durationMinutes: 45,
      mode: "ONLINE",
      locationOrLink: "https://meet.example.com",
      notes: "Technical round",
    },
    "jwt-token",
  );
  expect(lastCall()[0]).toBe("http://localhost:8081/api/interviews");
  expect(lastCall()[1].method).toBe("POST");
  expect(lastCall()[1].body).toContain('"scheduledAt":"2026-02-12T10:30:00.000Z"');

  await trackerApi.updateInterviewStatus("interview-1", "COMPLETED", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:8081/api/interviews/interview-1/status");
  expect(lastCall()[1].method).toBe("PATCH");
});
