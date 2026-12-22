import {
  createCompanyReview,
  deleteMyCompanyReview,
  getCompany,
  getJob,
  listCompanyReviews,
  listSavedJobs,
  saveJob,
  searchJobs,
  unsaveJob,
  updateMyCompanyReview,
} from "../src/features/jobs/jobs-api";
import { fakeResponse, job } from "./fixtures";

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("jobs API", () => {
  test("builds the Java search query with filters and skills", async () => {
    const fetchMock = mockFetch(fakeResponse({ content: [job], totalElements: 1 }));

    await searchJobs(
      { query: "java", location: "remote", skills: ["Java", "Spring"], page: 2, size: 10 },
      "access-1",
    );

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8081/api/jobs?query=java&location=remote&page=2&size=10&skills=Java&skills=Spring",
    );
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer access-1");
  });

  test("gets a job by encoded id", async () => {
    const fetchMock = mockFetch(fakeResponse(job));

    await getJob("job/1", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/jobs/job%2F1");
  });

  test("lists saved jobs for a seeker", async () => {
    const fetchMock = mockFetch(fakeResponse([job]));

    await listSavedJobs("seeker 1", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8081/api/jobs/saved?userId=seeker%201",
    );
  });

  test("saves and unsaves a job with the right methods", async () => {
    const fetchMock = mockFetch(fakeResponse(null, 204));

    await saveJob("job-1", "seeker-1", "access-1");
    await unsaveJob("job-1", "seeker-1", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8081/api/jobs/job-1/save?userId=seeker-1",
    );
    expect((fetchMock.mock.calls[0][1] as RequestInit).method).toBe("POST");
    expect((fetchMock.mock.calls[1][1] as RequestInit).method).toBe("DELETE");
  });
});

test("loads a company profile and reviews", async () => {
  const fetchMock = mockFetch(fakeResponse({ id: "company-1", name: "Acme" }));

  await getCompany("company-1", "access-1");
  await listCompanyReviews("company-1", "access-1");

  expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/companies/company-1");
  expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:8081/api/companies/company-1/reviews");
});

test("posts a company review as JSON", async () => {
  const fetchMock = mockFetch(
    fakeResponse(
      { id: "review-1", companyId: "company-1", seekerId: "seeker-1", rating: 5, body: "Great" },
      201,
    ),
  );

  await createCompanyReview(
    "company-1",
    { rating: 5, title: "Great", body: "Loved it" },
    "access-1",
  );

  expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8081/api/companies/company-1/reviews");
  const init = fetchMock.mock.calls[0][1] as RequestInit;
  expect(init.method).toBe("POST");
  expect(JSON.parse(init.body as string)).toEqual({
    rating: 5,
    title: "Great",
    body: "Loved it",
  });
});

test("updates and deletes my company review", async () => {
  const fetchMock = mockFetch(fakeResponse({ id: "review-1", rating: 4 }, 200));

  await updateMyCompanyReview(
    "company-1",
    { rating: 4, title: "Updated", body: "Better" },
    "access-1",
  );
  await deleteMyCompanyReview("company-1", "access-1");

  expect(fetchMock.mock.calls[0][0]).toBe(
    "http://localhost:8081/api/companies/company-1/reviews/me",
  );
  expect((fetchMock.mock.calls[0][1] as RequestInit).method).toBe("PUT");
  expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toEqual({
    rating: 4,
    title: "Updated",
    body: "Better",
  });
  expect(fetchMock.mock.calls[1][0]).toBe(
    "http://localhost:8081/api/companies/company-1/reviews/me",
  );
  expect((fetchMock.mock.calls[1][1] as RequestInit).method).toBe("DELETE");
});
