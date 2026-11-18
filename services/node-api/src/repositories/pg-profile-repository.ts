import type { Pool } from "pg";
import {
  parseRole,
  type ProfileLinks,
  type ProfilePatch,
  type ProfileRecord,
} from "../models/profile";
import type { ProfileRepository } from "./profile-repository";

interface ProfileRow {
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  phone: string | null;
  avatar_url: string | null;
  headline: string | null;
  summary: string | null;
  location: string | null;
  years_experience: number;
  desired_salary_min: string | null;
  desired_salary_max: string | null;
  skills: string[];
  links: ProfileLinks;
  created_at: Date;
  updated_at: Date;
}

const selectProfile = `
  SELECT u.id AS user_id, u.email, u.full_name, u.role, u.phone, u.avatar_url,
         p.headline, p.summary, p.location, p.years_experience,
         p.desired_salary_min, p.desired_salary_max, p.skills, p.links,
         p.created_at, p.updated_at
  FROM identity.users u
  JOIN identity.profiles p ON p.user_id = u.id
  WHERE u.id = $1
`;

const updateProfile = `
  UPDATE identity.profiles
  SET headline = $2, summary = $3, location = $4, years_experience = $5,
      desired_salary_min = $6, desired_salary_max = $7, skills = $8,
      links = $9::jsonb, updated_at = now()
  WHERE user_id = $1
`;

function mapRow(row: ProfileRow): ProfileRecord {
  return {
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: parseRole(row.role),
    phone: row.phone,
    avatarUrl: row.avatar_url,
    headline: row.headline,
    summary: row.summary,
    location: row.location,
    yearsExperience: row.years_experience,
    desiredSalaryMin: row.desired_salary_min === null ? null : Number(row.desired_salary_min),
    desiredSalaryMax: row.desired_salary_max === null ? null : Number(row.desired_salary_max),
    skills: row.skills ?? [],
    links: row.links ?? {},
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export class PgProfileRepository implements ProfileRepository {
  constructor(private readonly pool: Pool) {}

  async findById(userId: string): Promise<ProfileRecord | null> {
    const result = await this.pool.query<ProfileRow>(selectProfile, [userId]);
    const row = result.rows[0];
    return row ? mapRow(row) : null;
  }

  async update(userId: string, patch: ProfilePatch): Promise<ProfileRecord | null> {
    const result = await this.pool.query(updateProfile, [
      userId,
      patch.headline,
      patch.summary,
      patch.location,
      patch.yearsExperience,
      patch.desiredSalaryMin,
      patch.desiredSalaryMax,
      patch.skills,
      JSON.stringify(patch.links),
    ]);
    if (!result.rowCount) {
      return null;
    }
    return this.findById(userId);
  }
}
