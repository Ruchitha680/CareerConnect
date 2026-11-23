import request from "supertest";
import type {
  AdminAnalytics,
  ApplicationRecord,
  InterviewRecord,
  JobRecord,
  RecruiterWorkspace,
} from "../src/services/java-service";
import { JavaService } from "../src/services/java-service";
import { ADMIN_ID, asUser, makeTestApp, USER_ID } from "./support/app";

const RECRUITER_ID = "60000000-0000-4000-8000-000000000001";
const COMPANY_ID = "50000000-0000-4000-8000-000000000001";
const JOB_ID = "20000000-0000-4000-8000-000000000001";
const APPLICATION_ID = "30000000-0000-4000-8000-000000000001";
const INTERVIEW_ID = "40000000-0000-4000-8000-000000000001";

const job: JobRecord = {
  id: JOB_ID,
  companyId: COMPANY_ID,
  companyName: "Acme",
  recruiterId: RECRUITER_ID,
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

const workspace: RecruiterWorkspace = {
  recruiterId: RECRUITER_ID,
  postings: 4,
  publishedPostings: 2,
  applicants: 7,
  interviews: 3,
  recentApplicants: [application],
};

const analytics: AdminAnalytics = {
  jobs: 10,
  publishedJobs: 6,
  reportedJobs: 2,
  applications: 30,
  interviews: 9,
  applicationsByStatus: { APPLIED: 20, INTERVIEW: 10 } as AdminAnalytics["applicationsByStatus"],
};

function fakeJavaService(overrides: Partial<JavaService> = {}): JavaService {
  return {
    getJobs: jest.fn(async () => ({
      content: [job],
      page: 0,
      size: 12,
      totalElements: 1,
      totalPages: 1,
      last: true,
    })),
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
      note: "Follow up",
      createdAt: "2026-02-03T00:00:00.000Z",
    })),
    getNotes: jest.fn(async () => []),
    getInterviews: jest.fn(async () => [interview]),
    scheduleInterview: jest.fn(async () => interview),
    updateInterviewStatus: jest.fn(async () => interview),
    getRecruiterWorkspace: jest.fn(async () => workspace),
    getRecruiterPostings: jest.fn(async () => [job]),
    createJobPosting: jest.fn(async () => job),
    setJobPostingStatus: jest.fn(async () => job),
    getApplicants: jest.fn(async () => [application]),
    updateRecruiterApplicationStatus: jest.fn(async () => application),
    getResumeAccess: jest.fn(async () => ({
      applicationId: APPLICATION_ID,
      url: application.resumeUrl,
      fileName: "resume.pdf",
      expiresInSeconds: 300,
    })),
    getRecruiterInterviews: jest.fn(async () => [interview]),
    scheduleRecruiterInterview: jest.fn(async () => interview),
    updateRecruiterInterviewStatus: jest.fn(async () => interview),
    getAdminAnalytics: jest.fn(async () => analytics),
    getModeratedJobs: jest.fn(async () => [job]),
    moderateJob: jest.fn(async () => job),
    ...overrides,
  } as unknown as JavaService;
}

type Role = "JOB_SEEKER" | "RECRUITER" | "ADMIN";

async function graphqlRequest(
  javaService: JavaService,
  query: string,
  userId = USER_ID,
  roles: Role[] = ["JOB_SEEKER"],
  variables?: Record<string, unknown>,
) {
  const headers = await asUser(userId, roles);
  return request(makeTestApp(undefined, undefined, javaService))
    .post("/graphql")
    .set(headers)
    .send({ query, variables })
    .expect(200);
}

describe("Phase 10 GraphQL BFF", () => {
  it("lets recruiters aggregate their workspace", async () => {
    const javaService = fakeJavaService();
    const response = await graphqlRequest(
      javaService,
      `query Workspace($recruiterId: ID!) {
        recruiterWorkspace(recruiterId: $recruiterId) {
          postings publishedPostings applicants interviews recentApplicants { id status }
        }
      }`,
      RECRUITER_ID,
      ["RECRUITER"],
      { recruiterId: RECRUITER_ID },
    );

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.recruiterWorkspace.postings).toBe(4);
    expect(javaService.getRecruiterWorkspace).toHaveBeenCalledWith(
      RECRUITER_ID,
      expect.any(String),
    );
  });

  it("denies seekers access to recruiter workspace data", async () => {
    const response = await graphqlRequest(
      fakeJavaService(),
      `{ recruiterWorkspace(recruiterId: "${RECRUITER_ID}") { postings } }`,
    );

    expect(response.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });

  it("lets admins read platform analytics", async () => {
    const javaService = fakeJavaService();
    const response = await graphqlRequest(
      javaService,
      `{ adminAnalytics { jobs publishedJobs reportedJobs applications interviews applicationsByStatus { key count } } }`,
      ADMIN_ID,
      ["ADMIN"],
    );

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.adminAnalytics.jobs).toBe(10);
    expect(response.body.data.adminAnalytics.applicationsByStatus).toEqual([
      { key: "APPLIED", count: 20 },
      { key: "INTERVIEW", count: 10 },
    ]);
    expect(javaService.getAdminAnalytics).toHaveBeenCalled();
  });

  it("denies recruiters access to admin analytics", async () => {
    const response = await graphqlRequest(
      fakeJavaService(),
      "{ adminAnalytics { jobs } }",
      RECRUITER_ID,
      ["RECRUITER"],
    );

    expect(response.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });

  it("creates a job posting for a recruiter", async () => {
    const javaService = fakeJavaService();
    const input = {
      companyId: COMPANY_ID,
      recruiterId: RECRUITER_ID,
      title: "Java Developer",
      description: "Build services",
      location: "Bengaluru",
      workMode: "REMOTE",
      employmentType: "FULL_TIME",
      experienceLevel: "MID",
      salaryMin: 1000000,
      salaryMax: 1500000,
      status: "PUBLISHED",
      skills: ["Java"],
    };
    const response = await graphqlRequest(
      javaService,
      `mutation Create($input: JobPostingInput!) { createJobPosting(input: $input) { id title } }`,
      USER_ID,
      ["RECRUITER"],
      { input },
    );

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.createJobPosting.title).toBe("Java Developer");
  });

  it("rejects an invalid job posting before reaching Java", async () => {
    const javaService = fakeJavaService();
    const response = await graphqlRequest(
      javaService,
      `mutation { createJobPosting(input: { companyId: "${COMPANY_ID}", recruiterId: "${RECRUITER_ID}", title: "", description: "d", location: "l", workMode: REMOTE, employmentType: FULL_TIME, experienceLevel: MID, salaryMin: 10, salaryMax: 5, status: PUBLISHED, skills: [] }) { id } }`,
      USER_ID,
      ["RECRUITER"],
    );

    expect(response.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    expect(javaService.createJobPosting).not.toHaveBeenCalled();
  });

  it("lets an admin moderate a reported job", async () => {
    const javaService = fakeJavaService();
    const response = await graphqlRequest(
      javaService,
      `mutation { moderateJob(id: "${JOB_ID}", status: CLOSED) { id status } }`,
      ADMIN_ID,
      ["ADMIN"],
    );

    expect(response.body.errors).toBeUndefined();
    expect(javaService.moderateJob).toHaveBeenCalledWith(JOB_ID, "CLOSED", expect.any(String));
  });
});
