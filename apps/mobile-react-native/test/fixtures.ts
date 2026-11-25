import type { ResumeAnalysis, InterviewSession } from "../src/types/ai";
import type { Application, Interview, Job } from "../src/types/jobs";

export function fakeResponse<T>(
  body: T,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    json: async () => body,
  } as unknown as Response;
}

export const job: Job = {
  id: "job-1",
  companyId: "company-1",
  companyName: "Acme",
  recruiterId: "recruiter-1",
  recruiterName: "Recruiter",
  title: "Java Developer",
  description: "Build services",
  location: "Remote",
  workMode: "REMOTE",
  employmentType: "FULL_TIME",
  experienceLevel: "MID",
  salaryMin: 90000,
  salaryMax: 120000,
  status: "PUBLISHED",
  postedAt: "2026-01-01T00:00:00.000Z",
  closesAt: null,
  skills: ["Java", "Spring"],
};

export const application: Application = {
  id: "application-1",
  jobId: job.id,
  jobTitle: job.title,
  seekerId: "seeker-1",
  resumeUrl: "https://example.com/resume.pdf",
  coverLetter: "Hello",
  status: "APPLIED",
  appliedAt: "2026-01-02T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
};

export const interview: Interview = {
  id: "interview-1",
  applicationId: application.id,
  jobId: job.id,
  jobTitle: job.title,
  seekerId: application.seekerId,
  scheduledAt: "2030-01-02T00:00:00.000Z",
  durationMinutes: 45,
  mode: "ONLINE",
  locationOrLink: "https://example.com/meet",
  notes: "",
  status: "SCHEDULED",
  createdAt: "2026-01-02T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
};

export const resumeAnalysis: ResumeAnalysis = {
  id: "resume-1",
  userId: application.seekerId,
  fileName: "resume.pdf",
  objectKey: "resume-1.pdf",
  targetJobId: null,
  extractedSkills: ["Java"],
  experienceSummary: "Five years",
  score: 82,
  scoreBreakdown: [],
  missingSkills: ["Spring"],
  suggestions: ["Add Spring projects"],
  provider: "offline",
  createdAt: "2026-01-03T00:00:00.000Z",
};

export const interviewSession: InterviewSession = {
  id: "session-1",
  userId: application.seekerId,
  category: "JAVA",
  level: "INTERMEDIATE",
  targetJobId: null,
  status: "ACTIVE",
  questions: [{ id: "question-1", prompt: "Explain JVM?", sampleAnswer: "It runs bytecode" }],
  answers: [],
  averageScore: null,
  createdAt: "2026-01-04T00:00:00.000Z",
  updatedAt: "2026-01-04T00:00:00.000Z",
};
