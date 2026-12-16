import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/app-error";
import type { Role } from "../models/profile";

export type WorkMode = "ONSITE" | "REMOTE" | "HYBRID";
export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";
export type ExperienceLevel = "ENTRY" | "JUNIOR" | "MID" | "SENIOR" | "LEAD";
export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "REPORTED";
export type ApplicationStatus = "APPLIED" | "ASSESSMENT" | "INTERVIEW" | "SELECTED" | "REJECTED";
export type InterviewMode = "ONLINE" | "PHONE" | "ONSITE";
export type InterviewStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

export interface JobFilters {
  query?: string;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  experienceLevel?: ExperienceLevel;
  minSalary?: number;
  maxSalary?: number;
  skills?: string[];
  companyId?: string;
  page?: number;
  size?: number;
}

export interface JobRecord {
  id: string;
  companyId: string;
  companyName: string;
  recruiterId: string;
  recruiterName: string;
  title: string;
  description: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin: number | null;
  salaryMax: number | null;
  status: JobStatus;
  postedAt: string | null;
  closesAt: string | null;
  skills: string[];
}

export interface PagedJobs {
  content: JobRecord[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApplicationInput {
  jobId: string;
  seekerId: string;
  resumeUrl: string;
  coverLetter: string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  seekerId: string;
  resumeUrl: string;
  coverLetter: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface NoteInput {
  authorId: string;
  authorRole: Role;
  note: string;
}

export interface NoteRecord {
  id: string;
  applicationId: string;
  authorId: string;
  authorRole: Role;
  note: string;
  createdAt: string;
}

export interface InterviewInput {
  applicationId: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  locationOrLink: string;
  notes?: string;
}

export interface InterviewRecord {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  seekerId: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  locationOrLink: string;
  notes: string;
  status: InterviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobPostingInput {
  companyId: string;
  recruiterId: string;
  title: string;
  description: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  status: JobStatus;
  closesAt?: string;
  skills: string[];
}

export interface RecruiterWorkspace {
  recruiterId: string;
  postings: number;
  publishedPostings: number;
  applicants: number;
  interviews: number;
  recentApplicants: ApplicationRecord[];
}

export interface ResumeAccess {
  applicationId: string;
  url: string;
  fileName: string;
  expiresInSeconds: number;
}

export interface AdminAnalytics {
  jobs: number;
  publishedJobs: number;
  reportedJobs: number;
  applications: number;
  interviews: number;
  applicationsByStatus: Record<ApplicationStatus, number>;
}

type QueryParams = Record<string, string | number | string[] | undefined>;

export class JavaService {
  constructor(private readonly baseUrl: string) {}

  async getJobs(filters: JobFilters, token: string): Promise<PagedJobs> {
    const query = this.query({
      query: filters.query,
      location: filters.location,
      workMode: filters.workMode,
      employmentType: filters.employmentType,
      experienceLevel: filters.experienceLevel,
      minSalary: filters.minSalary,
      maxSalary: filters.maxSalary,
      skills: filters.skills,
      companyId: filters.companyId,
      page: filters.page,
      size: filters.size,
    });
    return this.request<PagedJobs>(`/api/jobs${query}`, token);
  }

  async getRecommendedJobs(skills: string[], token: string, limit = 6): Promise<JobRecord[]> {
    const query = this.query({ skills, limit });
    return this.request<JobRecord[]>(`/api/jobs/recommended${query}`, token);
  }

  async getJob(id: string, token: string): Promise<JobRecord> {
    return this.request<JobRecord>(`/api/jobs/${encodeURIComponent(id)}`, token);
  }

  async getSavedJobs(userId: string, token: string): Promise<JobRecord[]> {
    return this.request<JobRecord[]>(`/api/jobs/saved?userId=${encodeURIComponent(userId)}`, token);
  }

  async saveJob(id: string, userId: string, token: string): Promise<void> {
    await this.request<void>(
      `/api/jobs/${encodeURIComponent(id)}/save?userId=${encodeURIComponent(userId)}`,
      token,
      { method: "POST" },
    );
  }

  async unsaveJob(id: string, userId: string, token: string): Promise<void> {
    await this.request<void>(
      `/api/jobs/${encodeURIComponent(id)}/save?userId=${encodeURIComponent(userId)}`,
      token,
      { method: "DELETE" },
    );
  }

  async applyToJob(input: ApplicationInput, token: string): Promise<ApplicationRecord> {
    return this.request<ApplicationRecord>("/api/applications", token, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async getApplications(seekerId: string, token: string): Promise<ApplicationRecord[]> {
    return this.request<ApplicationRecord[]>(
      `/api/applications/me?seekerId=${encodeURIComponent(seekerId)}`,
      token,
    );
  }

  async updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
    token: string,
  ): Promise<ApplicationRecord> {
    return this.request<ApplicationRecord>(
      `/api/applications/${encodeURIComponent(id)}/status`,
      token,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
  }

  async addNote(id: string, input: NoteInput, token: string): Promise<NoteRecord> {
    return this.request<NoteRecord>(`/api/applications/${encodeURIComponent(id)}/notes`, token, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async getNotes(id: string, token: string): Promise<NoteRecord[]> {
    return this.request<NoteRecord[]>(`/api/applications/${encodeURIComponent(id)}/notes`, token);
  }

  async getInterviews(seekerId: string, token: string): Promise<InterviewRecord[]> {
    return this.request<InterviewRecord[]>(
      `/api/interviews/me?seekerId=${encodeURIComponent(seekerId)}`,
      token,
    );
  }

  async scheduleInterview(input: InterviewInput, token: string): Promise<InterviewRecord> {
    return this.request<InterviewRecord>("/api/interviews", token, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async updateInterviewStatus(
    id: string,
    status: InterviewStatus,
    token: string,
  ): Promise<InterviewRecord> {
    return this.request<InterviewRecord>(
      `/api/interviews/${encodeURIComponent(id)}/status`,
      token,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
  }

  async getRecruiterWorkspace(recruiterId: string, token: string): Promise<RecruiterWorkspace> {
    return this.request<RecruiterWorkspace>(
      `/api/recruiter/workspace?recruiterId=${encodeURIComponent(recruiterId)}`,
      token,
    );
  }

  async getRecruiterPostings(
    recruiterId: string,
    status: JobStatus | undefined,
    token: string,
  ): Promise<JobRecord[]> {
    const query = this.query({ recruiterId, status });
    return this.request<JobRecord[]>(`/api/recruiter/postings${query}`, token);
  }

  async createJobPosting(input: JobPostingInput, token: string): Promise<JobRecord> {
    return this.request<JobRecord>("/api/recruiter/postings", token, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async setJobPostingStatus(id: string, status: JobStatus, token: string): Promise<JobRecord> {
    return this.request<JobRecord>(
      `/api/recruiter/postings/${encodeURIComponent(id)}/status`,
      token,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
  }

  async getApplicants(
    recruiterId: string,
    jobId: string | undefined,
    status: ApplicationStatus | undefined,
    token: string,
  ): Promise<ApplicationRecord[]> {
    const query = this.query({ recruiterId, jobId, status });
    return this.request<ApplicationRecord[]>(`/api/recruiter/applications${query}`, token);
  }

  async updateRecruiterApplicationStatus(
    id: string,
    status: ApplicationStatus,
    token: string,
  ): Promise<ApplicationRecord> {
    return this.request<ApplicationRecord>(
      `/api/recruiter/applications/${encodeURIComponent(id)}/status`,
      token,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
  }

  async getResumeAccess(id: string, token: string): Promise<ResumeAccess> {
    return this.request<ResumeAccess>(
      `/api/recruiter/applications/${encodeURIComponent(id)}/resume`,
      token,
    );
  }

  async getRecruiterInterviews(recruiterId: string, token: string): Promise<InterviewRecord[]> {
    return this.request<InterviewRecord[]>(
      `/api/recruiter/interviews?recruiterId=${encodeURIComponent(recruiterId)}`,
      token,
    );
  }

  async scheduleRecruiterInterview(input: InterviewInput, token: string): Promise<InterviewRecord> {
    return this.request<InterviewRecord>("/api/recruiter/interviews", token, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async updateRecruiterInterviewStatus(
    id: string,
    status: InterviewStatus,
    token: string,
  ): Promise<InterviewRecord> {
    return this.request<InterviewRecord>(
      `/api/recruiter/interviews/${encodeURIComponent(id)}/status`,
      token,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
  }

  async getAdminAnalytics(token: string): Promise<AdminAnalytics> {
    return this.request<AdminAnalytics>("/api/admin/analytics", token);
  }

  async getModeratedJobs(status: JobStatus | undefined, token: string): Promise<JobRecord[]> {
    const query = this.query({ status });
    return this.request<JobRecord[]>(`/api/admin/jobs${query}`, token);
  }

  async moderateJob(id: string, status: JobStatus, token: string): Promise<JobRecord> {
    return this.request<JobRecord>(`/api/admin/jobs/${encodeURIComponent(id)}/status`, token, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  private query(params: QueryParams): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) {
        continue;
      }
      if (Array.isArray(value)) {
        for (const item of value) {
          search.append(key, item);
        }
      } else {
        search.set(key, String(value));
      }
    }
    const encoded = search.toString();
    return encoded ? `?${encoded}` : "";
  }

  private async request<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          ...((init.headers as Record<string, string> | undefined) ?? {}),
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch {
      throw new AppError(502, "UPSTREAM_UNAVAILABLE", "The job service is unavailable");
    }

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      const message = body?.message ?? `The job service returned ${response.status}`;
      if (response.status === 400) {
        throw new BadRequestError(message);
      }
      if (response.status === 401) {
        throw new UnauthorizedError(message);
      }
      if (response.status === 403) {
        throw new ForbiddenError(message);
      }
      if (response.status === 404) {
        throw new NotFoundError(message);
      }
      if (response.status === 409) {
        throw new ConflictError(message);
      }
      throw new AppError(502, "UPSTREAM_ERROR", message);
    }

    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }
}
