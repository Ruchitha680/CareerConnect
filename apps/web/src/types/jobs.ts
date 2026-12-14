import type {
  ApplicationStatus,
  EmploymentType,
  ExperienceLevel,
  InterviewMode,
  InterviewStatus,
  JobStatus,
  Role,
  WorkMode,
} from "@careerconnect/shared-types";

export interface Job {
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
  content: Job[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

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

export interface Company {
  id: string;
  name: string;
  website: string | null;
  logoUrl: string | null;
  description: string | null;
  createdAt: string;
}

export interface CompanyReview {
  id: string;
  companyId: string;
  seekerId: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
}

export interface CompanyReviews {
  companyId: string;
  averageRating: number;
  reviewCount: number;
  reviews: CompanyReview[];
}

export interface CompanyReviewInput {
  seekerId: string;
  rating: number;
  title: string;
  body: string;
}

export interface Application {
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

export interface ApplyInput {
  jobId: string;
  seekerId: string;
  resumeUrl: string;
  coverLetter: string;
}

export interface ApplicationNote {
  id: string;
  applicationId: string;
  authorId: string;
  authorRole: Role;
  note: string;
  createdAt: string;
}

export interface NoteInput {
  authorId: string;
  authorRole: Role;
  note: string;
}

export interface Interview {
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

export interface InterviewInput {
  applicationId: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  locationOrLink: string;
  notes: string;
}
