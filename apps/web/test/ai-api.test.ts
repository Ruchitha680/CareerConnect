import * as interviewApi from "../src/features/interview/interview-api";
import * as resumeApi from "../src/features/resume/resume-api";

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
  global.fetch = jest.fn().mockResolvedValue(fakeResponse([]));
});

afterAll(() => {
  global.fetch = originalFetch;
});

function lastCall(): [string, RequestInit] {
  const calls = (global.fetch as jest.Mock).mock.calls;
  return calls[calls.length - 1] as [string, RequestInit];
}

test("resume API sends uploads as FormData with encoded query values", async () => {
  const file = new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" });
  await resumeApi.analyseResume(
    file,
    { targetJobId: "job-1", targetDescription: "Java & SQL" },
    "jwt-token",
  );

  const [url, init] = lastCall();
  expect(url).toBe(
    "http://localhost:4000/api/resumes/analyse?targetJobId=job-1&targetDescription=Java+%26+SQL",
  );
  expect(init.method).toBe("POST");
  expect(init.body).toBeInstanceOf(FormData);
  expect((init.body as FormData).get("file")).toBe(file);
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer jwt-token");
  expect((init.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
});

test("resume history and file routes use private AI endpoints", async () => {
  await resumeApi.listResumes("jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:4000/api/resumes");

  await resumeApi.getResume("analysis/1", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:4000/api/resumes/analysis%2F1");

  await resumeApi.downloadResumeFile("analysis-1", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:4000/api/resumes/analysis-1/file");
});

test("interview API delegates question, history and answer calls", async () => {
  await interviewApi.generateQuestions({ category: "JAVA", level: "BASIC", count: 3 }, "jwt-token");
  let call = lastCall();
  expect(call[0]).toBe("http://localhost:4000/api/interviews/questions");
  expect(call[1].body).toBe(JSON.stringify({ category: "JAVA", level: "BASIC", count: 3 }));

  await interviewApi.listSessions("jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:4000/api/interviews");

  await interviewApi.getSession("session-1", "jwt-token");
  expect(lastCall()[0]).toBe("http://localhost:4000/api/interviews/session-1");

  await interviewApi.submitAnswer(
    "session-1",
    { questionId: "q1", answer: "A detailed answer" },
    "jwt-token",
  );
  call = lastCall();
  expect(call[0]).toBe("http://localhost:4000/api/interviews/session-1/answers");
  expect(call[1].method).toBe("POST");
});
