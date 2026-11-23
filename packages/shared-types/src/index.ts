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

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}
