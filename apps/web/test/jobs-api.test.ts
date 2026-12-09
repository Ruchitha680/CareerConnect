import * as jobsApi from "../src/features/jobs/jobs-api";

const originalFetch = global.fetch;

function fakeResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue(fakeResponse({ content: [], totalElements: 0 }));
});

afterAll(() => {
  global.fetch = originalFetch;
});

function lastUrl(): string {
  return (global.fetch as jest.Mock).mock.calls[0][0] as string;
}

test("searchJobs sends filters and pagination to the Java service", async () => {
  await jobsApi.searchJobs(
    {
      query: "java",
      workMode: "REMOTE",
      skills: ["Java", "Spring Boot"],
      companyId: "company-1",
      page: 1,
      size: 10,
    },
    "jwt-token",
  );

  expect(lastUrl()).toContain("http://localhost:8081/api/jobs?");
  expect(lastUrl()).toContain("query=java");
  expect(lastUrl()).toContain("workMode=REMOTE");
  expect(lastUrl()).toContain("page=1");
  expect(lastUrl()).toContain("size=10");
  expect(lastUrl()).toContain("skills=Java");
  expect(lastUrl()).toContain("skills=Spring+Boot");
  expect(lastUrl()).toContain("companyId=company-1");
  expect(global.fetch).toHaveBeenCalledWith(
    lastUrl(),
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer jwt-token" }),
    }),
  );
});

test("getJob, listSavedJobs, saveJob and unsaveJob use the Java routes", async () => {
  await jobsApi.getJob("job-1", "jwt-token");
  expect(lastUrl()).toBe("http://localhost:8081/api/jobs/job-1");

  global.fetch = jest
    .fn()
    .mockResolvedValueOnce(fakeResponse([], 200))
    .mockResolvedValueOnce(fakeResponse(undefined, 204))
    .mockResolvedValueOnce(fakeResponse(undefined, 204));
  await jobsApi.listSavedJobs("user-1", "jwt-token");
  await jobsApi.saveJob("job-1", "user-1", "jwt-token");
  await jobsApi.unsaveJob("job-1", "user-1", "jwt-token");

  const calls = (global.fetch as jest.Mock).mock.calls;
  expect(calls[0][0]).toBe("http://localhost:8081/api/jobs/saved?userId=user-1");
  expect(calls[1]).toEqual([
    "http://localhost:8081/api/jobs/job-1/save?userId=user-1",
    expect.objectContaining({ method: "POST" }),
  ]);
  expect(calls[2]).toEqual([
    "http://localhost:8081/api/jobs/job-1/save?userId=user-1",
    expect.objectContaining({ method: "DELETE" }),
  ]);
});
