import pino from "pino";
import request from "supertest";
import { createApp } from "../src/app";
import { loadEnv } from "../src/config/env";
import { NotFoundError, ServiceUnavailableError } from "../src/errors/app-error";
import type {
  AiService,
  AnalyseInput,
  AnswerInput,
  InterviewSession,
  QuestionInput,
  ResumeAnalysis,
  ResumeUpload,
} from "../src/services/ai-service";
import { asUser, makeTestApp, testTokens, USER_ID } from "./support/app";
import { InMemoryAuthRepository } from "./support/in-memory-auth-repository";
import { InMemoryProfileRepository } from "./support/in-memory-profile-repository";

const JOB_ID = "30000000-0000-4000-8000-000000000001";

const analysis: ResumeAnalysis = {
  id: "analysis-1",
  userId: USER_ID,
  fileName: "demo.pdf",
  objectKey: `resumes/${USER_ID}/abc.pdf`,
  targetJobId: JOB_ID,
  extractedSkills: ["Java", "SQL"],
  experienceSummary: "3 years of experience stated.",
  score: 78,
  scoreBreakdown: [
    { section: "Skills", score: 30, maximum: 40, reason: "2 of 6 target skills found." },
  ],
  missingSkills: ["Hibernate"],
  suggestions: ["Add Hibernate to the skills section."],
  provider: "offline",
  createdAt: "2026-11-20T10:00:00Z",
};

const session: InterviewSession = {
  id: "session-1",
  userId: USER_ID,
  category: "JAVA",
  level: "INTERMEDIATE",
  targetJobId: null,
  status: "IN_PROGRESS",
  questions: [{ id: "q1", prompt: "What is Java?", sampleAnswer: "A language." }],
  answers: [],
  averageScore: null,
  createdAt: "2026-11-20T10:00:00Z",
  updatedAt: "2026-11-20T10:00:00Z",
};

function fakeAiService(uploadLimit = 10 * 1024 * 1024) {
  const mocks = {
    uploadLimit,
    analyseResume: jest.fn(
      async (_upload: ResumeUpload, _input: AnalyseInput, _token: string, _requestId?: string) =>
        analysis,
    ),
    listResumes: jest.fn(async () => [analysis]),
    getResume: jest.fn(async () => analysis),
    getResumeFile: jest.fn(async () => ({
      contentType: "application/pdf",
      fileName: 'demo.pdf"; malicious',
      content: Buffer.from("%PDF-1.4 demo"),
    })),
    generateQuestions: jest.fn(
      async (_input: QuestionInput, _token: string, _requestId?: string) => session,
    ),
    listSessions: jest.fn(async () => [session]),
    getSession: jest.fn(async () => session),
    submitAnswer: jest.fn(
      async (_id: string, _input: AnswerInput, _token: string, _requestId?: string) => session,
    ),
  };
  return { service: mocks as unknown as AiService, mocks };
}

test("AI routes require a job seeker token", async () => {
  const { service } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);

  await request(app).get("/api/resumes").expect(401);
  await request(app)
    .get("/api/resumes")
    .set(await asUser(USER_ID, ["RECRUITER"]))
    .expect(403);
  await request(app)
    .get("/api/resumes")
    .set(await asUser(USER_ID))
    .expect(200);
});

test("analyse forwards the raw PDF, original filename, query and bearer token", async () => {
  const { service, mocks } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);

  const response = await request(app)
    .post(`/api/resumes/analyse?targetJobId=${JOB_ID}&targetDescription=Java%20and%20SQL`)
    .set(await asUser(USER_ID))
    .attach("file", Buffer.from("%PDF-1.4 demo"), {
      filename: "my-resume.pdf",
      contentType: "application/pdf",
    })
    .expect(200);

  expect(response.body).toEqual(analysis);
  const call = mocks.analyseResume.mock.calls[0];
  expect(call?.[0].fileName).toBe("my-resume.pdf");
  expect(call?.[0].body.toString()).toContain("%PDF-1.4");
  expect(call?.[1]).toEqual({ targetJobId: JOB_ID, targetDescription: "Java and SQL" });
  expect(call?.[2]).not.toContain("Bearer ");
  expect(call?.[3]).toBe(response.headers["x-request-id"]);
});

test("analyse rejects invalid query values before calling the AI service", async () => {
  const { service, mocks } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);

  await request(app)
    .post("/api/resumes/analyse?targetJobId=not-a-uuid")
    .set(await asUser(USER_ID))
    .attach("file", Buffer.from("%PDF-1.4 demo"), {
      filename: "resume.pdf",
      contentType: "application/pdf",
    })
    .expect(400);

  expect(mocks.analyseResume).not.toHaveBeenCalled();
});

test("analyse rejects uploads over the configured limit", async () => {
  const { service, mocks } = fakeAiService(20);
  const app = makeTestApp(undefined, undefined, undefined, service);

  const response = await request(app)
    .post("/api/resumes/analyse")
    .set(await asUser(USER_ID))
    .attach("file", Buffer.from("%PDF-1.4 " + "x".repeat(200)), {
      filename: "resume.pdf",
      contentType: "application/pdf",
    })
    .expect(413);

  expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  expect(mocks.analyseResume).not.toHaveBeenCalled();
});

test("history and file routes delegate to the AI service", async () => {
  const { service, mocks } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);

  await request(app)
    .get("/api/resumes")
    .set(await asUser(USER_ID))
    .expect(200);
  await request(app)
    .get("/api/resumes/analysis-1")
    .set(await asUser(USER_ID))
    .expect(200);

  const file = await request(app)
    .get("/api/resumes/analysis-1/file")
    .set(await asUser(USER_ID))
    .expect(200);

  expect(mocks.listResumes).toHaveBeenCalledTimes(1);
  expect(mocks.getResume).toHaveBeenCalledWith(
    "analysis-1",
    expect.any(String),
    expect.any(String),
  );
  expect(file.headers["content-type"]).toContain("application/pdf");
  expect(file.headers["content-disposition"]).toBe('inline; filename="demo.pdf_malicious"');
  expect(file.headers["cache-control"]).toBe("no-store");
  expect(file.body.toString()).toContain("%PDF-1.4");
});

test("upstream errors keep stable codes", async () => {
  const { service, mocks } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);
  const headers = await asUser(USER_ID);

  mocks.getResume.mockRejectedValueOnce(new NotFoundError("Analysis not found"));
  const missing = await request(app).get("/api/resumes/missing").set(headers).expect(404);
  expect(missing.body.error.code).toBe("NOT_FOUND");

  mocks.listResumes.mockRejectedValueOnce(new ServiceUnavailableError());
  const unavailable = await request(app).get("/api/resumes").set(headers).expect(503);
  expect(unavailable.body.error.code).toBe("UPSTREAM_UNAVAILABLE");
});

test("interview routes validate input and delegate to the AI service", async () => {
  const { service, mocks } = fakeAiService();
  const app = makeTestApp(undefined, undefined, undefined, service);
  const headers = await asUser(USER_ID);

  await request(app)
    .post("/api/interviews/questions")
    .set(headers)
    .send({ category: "JAVA", level: "INTERMEDIATE", count: 2 })
    .expect(200);
  expect(mocks.generateQuestions).toHaveBeenCalledWith(
    { category: "JAVA", level: "INTERMEDIATE", count: 2 },
    expect.any(String),
    expect.any(String),
  );

  await request(app)
    .post("/api/interviews/questions")
    .set(headers)
    .send({ category: "UNKNOWN", level: "BASIC", count: 99 })
    .expect(400);

  await request(app)
    .post("/api/interviews/session-1/answers")
    .set(headers)
    .send({ questionId: "q1", answer: "short" })
    .expect(400);

  await request(app)
    .post("/api/interviews/session-1/answers")
    .set(headers)
    .send({ questionId: "q1", answer: "A long enough answer about Java interfaces." })
    .expect(200);
  expect(mocks.submitAnswer).toHaveBeenCalledWith(
    "session-1",
    { questionId: "q1", answer: "A long enough answer about Java interfaces." },
    expect.any(String),
    expect.any(String),
  );

  await request(app).get("/api/interviews").set(headers).expect(200);
  await request(app).get("/api/interviews/session-1").set(headers).expect(200);
});

test("env validates the AI service URL and upload limit", () => {
  const env = loadEnv({
    NODE_ENV: "test",
    AI_SERVICE_URL: "http://localhost:9999",
    AI_UPLOAD_MAX_BYTES: "2048",
  });
  expect(env.AI_SERVICE_URL).toBe("http://localhost:9999");
  expect(env.AI_UPLOAD_MAX_BYTES).toBe(2048);

  expect(() =>
    createApp({
      env,
      logger: pino({ level: "silent" }),
      profileRepository: new InMemoryProfileRepository(),
      authRepository: new InMemoryAuthRepository(),
      tokenService: testTokens,
    }),
  ).not.toThrow();
});
