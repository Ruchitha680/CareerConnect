import type { Role } from "@careerconnect/shared-types";

export interface Profile {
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
  links: Record<string, string>;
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
  links: Record<string, string>;
}
