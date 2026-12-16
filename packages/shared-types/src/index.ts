/**
 * Shared domain contracts used by the web app, mobile apps and Node API.
 * Only values that genuinely cross service boundaries belong here.
 */

export const ROLES = ["JOB_SEEKER", "RECRUITER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const APPLICATION_STATUSES = [
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "SELECTED",
  "REJECTED",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const WORK_MODES = ["ONSITE", "REMOTE", "HYBRID"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const EXPERIENCE_LEVELS = ["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD"] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED", "REPORTED"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const INTERVIEW_MODES = ["ONLINE", "PHONE", "ONSITE"] as const;
export type InterviewMode = (typeof INTERVIEW_MODES)[number];

export const INTERVIEW_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED"] as const;
export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number];

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  emailVerified: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  expiresIn: number;
}

export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: Role;
}

export interface RegisterResponse {
  user: AuthUser;
  verificationToken?: string;
}

export interface ForgotPasswordResponse {
  token?: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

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

export type AiCategory = "JAVA" | "SPRING_BOOT" | "SQL" | "PYTHON" | "REACT" | "GENERAL";
export type AiLevel = "BASIC" | "INTERMEDIATE" | "ADVANCED";

export interface ScorePart {
  section: string;
  score: number;
  maximum: number;
  reason: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  fileName: string;
  objectKey: string;
  targetJobId: string | null;
  extractedSkills: string[];
  experienceSummary: string;
  score: number;
  scoreBreakdown: ScorePart[];
  missingSkills: string[];
  suggestions: string[];
  provider: string;
  createdAt: string;
}

export interface AnalyseInput {
  targetJobId?: string;
  targetDescription?: string;
}

export interface InterviewQuestion {
  id: string;
  prompt: string;
  sampleAnswer: string;
}

export interface InterviewAnswer {
  questionId: string;
  answer: string;
  score: number;
  feedback: string;
  missingKeywords: string[];
}

export interface InterviewSession {
  id: string;
  userId: string;
  category: AiCategory;
  level: AiLevel;
  targetJobId: string | null;
  status: string;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  averageScore: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionInput {
  category: AiCategory;
  level: AiLevel;
  targetJobId?: string;
  count?: number;
}

export interface AnswerInput {
  questionId: string;
  answer: string;
}
