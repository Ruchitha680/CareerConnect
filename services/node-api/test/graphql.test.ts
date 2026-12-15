import request from "supertest";
import { ConflictError } from "../src/errors/app-error";
import type {
  ApplicationRecord,
  InterviewRecord,
  JobRecord,
  PagedJobs,
} from "../src/services/java-service";
import { JavaService } from "../src/services/java-service";
import { ADMIN_ID, asUser, makeTestApp, USER_ID } from "./support/app";

const JOB_ID = "20000000-0000-4000-8000-000000000001";
const APPLICATION_ID = "30000000-0000-4000-8000-000000000001";
const INTERVIEW_ID = "40000000-0000-4000-8000-000000000001";

const job: JobRecord = {
  id: JOB_ID,
  companyId: "50000000-0000-4000-8000-000000000001",
  companyName: "Acme",
  recruiterId: "60000000-0000-4000-8000-000000000001",
  recruiterName: "Riya Recruiter",
  title: "Java Developer",
  description: "Build services",
  location: "Bengaluru",
  workMode: "HYBRID",
  employmentType: "FULL_TIME",
  experienceLevel: "MID",
  salaryMin: 1000000,
  salaryMax: 1500000,
  status: "PUBLISHED",
  postedAt: "2026-01-01T00:00:00.000Z",
  closesAt: null,
  skills: ["Java", "SQL"],
};

const pagedJobs: PagedJobs = {
  content: [job],
  page: 0,
  size: 12,
  totalElements: 1,
  totalPages: 1,
  last: true,
};

const application: ApplicationRecord = {
  id: APPLICATION_ID,
  jobId: JOB_ID,
  jobTitle: job.title,
  seekerId: USER_ID,
  resumeUrl: "https://example.com/resume.pdf",
  coverLetter: "I would like to apply.",
  status: "APPLIED",
  appliedAt: "2026-02-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
};

const interview: InterviewRecord = {
  id: INTERVIEW_ID,
  applicationId: APPLICATION_ID,
  jobId: JOB_ID,
  jobTitle: job.title,
  seekerId: USER_ID,
  scheduledAt: "2026-03-01T10:00:00.000Z",
  durationMinutes: 45,
  mode: "ONLINE",
  locationOrLink: "https://meet.example.com/interview",
  notes: "Technical round",
  status: "SCHEDULED",
  createdAt: "2026-02-02T00:00:00.000Z",
  updatedAt: "2026-02-02T00:00:00.000Z",
};

function fakeJavaService(overrides: Partial<JavaService> = {}): JavaService {
  return {
    getJobs: jest.fn(async () => pagedJobs),
    getRecommendedJobs: jest.fn(async () => [job]),
    getJob: jest.fn(async () => job),
    getSavedJobs: jest.fn(async () => [job]),
    saveJob: jest.fn(async () => undefined),
    unsaveJob: jest.fn(async () => undefined),
    applyToJob: jest.fn(async () => application),
    getApplications: jest.fn(async () => [application]),
    updateApplicationStatus: jest.fn(async () => application),
    addNote: jest.fn(async () => ({
      id: INTERVIEW_ID,
      applicationId: APPLICATION_ID,
      authorId: USER_ID,
      authorRole: "JOB_SEEKER" as const,
      note: "Follow up next week",
      createdAt: "2026-02-03T00:00:00.000Z",
    })),
    getNotes: jest.fn(async () => []),
    getInterviews: jest.fn(async () => [interview]),
    scheduleInterview: jest.fn(async () => interview),
    updateInterviewStatus: jest.fn(async () => interview),
    ...overrides,
  } as unknown as JavaService;
}

async function graphqlRequest(
  javaService: JavaService,
  query: string,
  userId = USER_ID,
  roles: Array<"JOB_SEEKER" | "RECRUITER" | "ADMIN"> = ["JOB_SEEKER"],
) {
  const headers = await asUser(userId, roles);
  return request(makeTestApp(undefined, undefined, javaService))
    .post("/graphql")
    .set(headers)
    .send({ query })
    .expect(200);
}

describe("GraphQL BFF", () => {
  it("describes the endpoint for an authenticated GET", async () => {
    const response = await request(makeTestApp(undefined, undefined, fakeJavaService()))
      .get("/graphql")
      .set(await asUser(USER_ID))
      .expect(200);

    expect(response.body.service).toBe("CareerConnect GraphQL BFF");
    expect(response.body.endpoint).toBe("/graphql");
  });

  it("requires an identity", async () => {
    const response = await request(makeTestApp(undefined, undefined, fakeJavaService()))
      .post("/graphql")
      .send({ query: "{ me { fullName } }" })
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("aggregates the dashboard through the Java service", async () => {
    const javaService = fakeJavaService();
    const query = `query Dashboard {
      dashboard {
        profile { fullName links { key value } }
        savedJobs { title }
        applications { status }
        interviews { status }
        recommendedJobs { title }
      }
    }`;

    const response = await graphqlRequest(javaService, query);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.dashboard.profile.fullName).toBe("Asha Seeker");
    expect(response.body.data.dashboard.savedJobs).toEqual([{ title: "Java Developer" }]);
    expect(response.body.data.dashboard.applications).toEqual([{ status: "APPLIED" }]);
    expect(response.body.data.dashboard.interviews).toEqual([{ status: "SCHEDULED" }]);
    expect(javaService.getSavedJobs).toHaveBeenCalledWith(USER_ID, expect.any(String));
    expect(javaService.getApplications).toHaveBeenCalledWith(USER_ID, expect.any(String));
    expect(javaService.getInterviews).toHaveBeenCalledWith(USER_ID, expect.any(String));
    expect(javaService.getRecommendedJobs).toHaveBeenCalledWith(
      ["Java", "SQL"],
      expect.any(String),
      6,
    );
  });

  it("saves a job for the signed-in seeker", async () => {
    const javaService = fakeJavaService();
    const query = `mutation { saveJob(id: "${JOB_ID}") }`;

    const response = await graphqlRequest(javaService, query);

    expect(response.body.data.saveJob).toBe(true);
    expect(javaService.saveJob).toHaveBeenCalledWith(JOB_ID, USER_ID, expect.any(String));
  });

  it("returns validation errors in GraphQL extensions", async () => {
    const response = await graphqlRequest(fakeJavaService(), `mutation { saveJob(id: "bad") }`);

    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    expect(response.body.errors[0].extensions.status).toBe(400);
    expect(response.body.errors[0].extensions.details.formErrors).toContain(
      "A valid UUID is required",
    );
  });

  it("rejects recruiter-only status changes from a job seeker", async () => {
    const response = await graphqlRequest(
      fakeJavaService(),
      `mutation { updateApplicationStatus(id: "${APPLICATION_ID}", status: INTERVIEW) { id } }`,
    );

    expect(response.body.errors[0].extensions.code).toBe("FORBIDDEN");
    expect(response.body.errors[0].extensions.status).toBe(403);
  });

  it("lets an admin change an application status", async () => {
    const javaService = fakeJavaService();
    const response = await graphqlRequest(
      javaService,
      `mutation { updateApplicationStatus(id: "${APPLICATION_ID}", status: INTERVIEW) { status } }`,
      ADMIN_ID,
      ["ADMIN"],
    );

    expect(response.body.data.updateApplicationStatus.status).toBe("APPLIED");
    expect(javaService.updateApplicationStatus).toHaveBeenCalledWith(
      APPLICATION_ID,
      "INTERVIEW",
      expect.any(String),
    );
  });

  it("preserves upstream error codes", async () => {
    const javaService = fakeJavaService({
      getJobs: jest.fn(async () => {
        throw new ConflictError("Java service is busy");
      }),
    });

    const response = await graphqlRequest(javaService, "{ jobs { totalElements } }");

    expect(response.body.errors[0].extensions.code).toBe("CONFLICT");
    expect(response.body.errors[0].message).toBe("Java service is busy");
  });
});
