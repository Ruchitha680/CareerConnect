export type Role = "JOB_SEEKER" | "RECRUITER" | "ADMIN";

export const ROLES: readonly Role[] = ["JOB_SEEKER", "RECRUITER", "ADMIN"];

export function parseRole(value: string): Role {
  const role = ROLES.find((candidate) => candidate === value);
  if (!role) {
    throw new Error(`Unexpected role stored in database: ${value}`);
  }
  return role;
}

export type ProfileLinks = Record<string, string>;

export interface ProfileRecord {
  userId: string;
  email: string;
  fullName: string;
  role: Role;
  phone: string | null;
  avatarUrl: string | null;
  headline: string | null;
  summary: string | null;
  location: string | null;
  yearsExperience: number;
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  skills: string[];
  links: ProfileLinks;
  createdAt: string;
  updatedAt: string;
}

export interface ProfilePatch {
  headline: string | null;
  summary: string | null;
  location: string | null;
  yearsExperience: number;
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  skills: string[];
  links: ProfileLinks;
}

export type ProfileResponse = Omit<ProfileRecord, "desiredSalaryMin" | "desiredSalaryMax"> & {
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
};

export function toProfileResponse(record: ProfileRecord): ProfileResponse {
  return record;
}
