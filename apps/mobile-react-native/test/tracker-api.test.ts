import {
  applyToJob,
  listApplications,
  listInterviews,
  updateApplicationStatus,
  updateInterviewStatus,
} from "../src/features/tracker/tracker-api";
import { application, fakeResponse } from "./fixtures";

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("tracker API", () => {
  test("applies to a job through the Java service", async () => {
    const fetchMock = mockFetch(fakeResponse(application, 201));
    const input = {
      jobId: "job-1",
      seekerId: "seeker-1",
      resumeUrl: "https://example.com/resume.pdf",
      coverLetter: "Hello",
    };

    await applyToJob(input, "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/applications");
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(input);
  });

  test("lists applications and interviews for the seeker", async () => {
    const fetchMock = mockFetch(fakeResponse([application]));

    await listApplications("seeker-1", "access-1");
    await listInterviews("seeker-1", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8081/api/applications/me?seekerId=seeker-1",
    );
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://localhost:8081/api/interviews/me?seekerId=seeker-1",
    );
  });

  test("updates application and interview status with PATCH", async () => {
    const fetchMock = mockFetch(fakeResponse(application));

    await updateApplicationStatus("app-1", "INTERVIEW", "access-1");
    await updateInterviewStatus("interview-1", "CANCELLED", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/applications/app-1/status");
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toEqual({
      status: "INTERVIEW",
    });
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://localhost:8081/api/interviews/interview-1/status",
    );
    expect((fetchMock.mock.calls[1][1] as RequestInit).method).toBe("PATCH");
  });
});
