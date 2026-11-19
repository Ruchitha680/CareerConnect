import type { Application, ApplicationNote, Interview, Job, PagedJobs } from "../src/types/jobs";

export const sampleJob: Job = {
  id: "30000000-0000-4000-8000-000000000001",
  companyId: "20000000-0000-4000-8000-000000000001",
  companyName: "TechNova",
  recruiterId: "25000000-0000-4000-8000-000000000001",
  recruiterName: "Ravi Recruiter",
  title: "Java Developer",
  description: "Build Spring Boot services with PostgreSQL.",
  location: "Bengaluru",
  workMode: "REMOTE",
  employmentType: "FULL_TIME",
  experienceLevel: "MID",
  salaryMin: 90000,
  salaryMax: 130000,
  status: "PUBLISHED",
  postedAt: "2026-02-01T09:00:00Z",
  closesAt: "2026-03-01T09:00:00Z",
  skills: ["Java", "Spring Boot"],
};

export const sampleJobTwo: Job = {
  ...sampleJob,
  id: "30000000-0000-4000-8000-000000000002",
  title: "Frontend Engineer",
  companyName: "WebWorks",
  workMode: "HYBRID",
  skills: ["React", "TypeScript"],
};

export const pagedJobs: PagedJobs = {
  content: [sampleJob, sampleJobTwo],
  page: 0,
  size: 9,
  totalElements: 2,
  totalPages: 1,
  last: true,
};

export const sampleApplication: Application = {
  id: "40000000-0000-4000-8000-000000000001",
  jobId: sampleJob.id,
  jobTitle: sampleJob.title,
  seekerId: "10000000-0000-4000-8000-000000000001",
  resumeUrl: "https://example.com/resume.pdf",
  coverLetter: "I would like to join the team.",
  status: "APPLIED",
  appliedAt: "2026-02-05T10:00:00Z",
  updatedAt: "2026-02-05T10:00:00Z",
};

export const sampleNote: ApplicationNote = {
  id: "50000000-0000-4000-8000-000000000001",
  applicationId: sampleApplication.id,
  authorId: sampleApplication.seekerId,
  authorRole: "JOB_SEEKER",
  note: "Follow up after one week.",
  createdAt: "2026-02-06T10:00:00Z",
};

export const sampleInterview: Interview = {
  id: "60000000-0000-4000-8000-000000000001",
  applicationId: sampleApplication.id,
  jobId: sampleJob.id,
  jobTitle: sampleJob.title,
  seekerId: sampleApplication.seekerId,
  scheduledAt: "2026-02-12T10:30:00Z",
  durationMinutes: 45,
  mode: "ONLINE",
  locationOrLink: "https://meet.example.com/interview",
  notes: "Technical round",
  status: "SCHEDULED",
  createdAt: "2026-02-07T10:00:00Z",
  updatedAt: "2026-02-07T10:00:00Z",
};
