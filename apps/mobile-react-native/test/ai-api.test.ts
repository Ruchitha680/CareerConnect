import { File } from "expo-file-system";
import { analyseResume, downloadResumeFile, listResumes } from "../src/features/resume/resume-api";
import {
  generateQuestions,
  listSessions,
  submitAnswer,
} from "../src/features/interview/interview-api";
import { fakeResponse, interviewSession, resumeAnalysis } from "./fixtures";

jest.mock("expo-file-system", () => {
  class MockFile {
    static downloadFileAsync = jest.fn();
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
  }
  return { File: MockFile, Paths: { cache: "file:///cache" } };
});

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("resume API", () => {
  test("uploads the picked PDF as multipart form data", async () => {
    const fetchMock = mockFetch(fakeResponse(resumeAnalysis, 201));

    await analyseResume(
      { uri: "file:///resume.pdf", name: "resume.pdf", type: "application/pdf" },
      { targetJobId: "job-1" },
      "access-1",
    );

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:4000/api/resumes/analyse?targetJobId=job-1",
    );
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer access-1");
  });

  test("lists private resume analyses", async () => {
    const fetchMock = mockFetch(fakeResponse([resumeAnalysis]));

    await listResumes("access-1");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:4000/api/resumes");
  });

  test("downloads a resume with the bearer token", async () => {
    const download = jest
      .mocked(File.downloadFileAsync)
      .mockResolvedValue({ uri: "file:///cache/resume.pdf" } as unknown as File);

    await expect(downloadResumeFile("resume-1", "access-1")).resolves.toBe(
      "file:///cache/resume.pdf",
    );
    const [url, , options] = download.mock.calls[0] ?? [];
    expect(url).toBe("http://localhost:4000/api/resumes/resume-1/file");
    expect(options).toEqual({
      headers: { Authorization: "Bearer access-1" },
      idempotent: true,
    });
  });
});

describe("interview API", () => {
  test("generates a practice session", async () => {
    const fetchMock = mockFetch(fakeResponse(interviewSession, 201));

    await generateQuestions({ category: "JAVA", level: "INTERMEDIATE", count: 5 }, "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:4000/api/interviews/questions");
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toEqual({
      category: "JAVA",
      level: "INTERMEDIATE",
      count: 5,
    });
  });

  test("lists sessions and submits an answer", async () => {
    const fetchMock = mockFetch(fakeResponse(interviewSession));

    await listSessions("access-1");
    await submitAnswer(
      "session-1",
      { questionId: "question-1", answer: "It runs bytecode" },
      "access-1",
    );

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:4000/api/interviews");
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://localhost:4000/api/interviews/session-1/answers",
    );
    expect((fetchMock.mock.calls[1][1] as RequestInit).method).toBe("POST");
  });
});
