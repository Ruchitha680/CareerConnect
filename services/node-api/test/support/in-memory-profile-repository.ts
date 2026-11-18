import type { ProfilePatch, ProfileRecord } from "../../src/models/profile";
import type { ProfileRepository } from "../../src/repositories/profile-repository";

export function makeProfile(userId: string): ProfileRecord {
  return {
    userId,
    email: "seeker@careerconnect.local",
    fullName: "Asha Seeker",
    role: "JOB_SEEKER",
    phone: null,
    avatarUrl: null,
    headline: "Backend developer",
    summary: "Java and Node developer",
    location: "Bengaluru",
    yearsExperience: 4,
    desiredSalaryMin: 800000,
    desiredSalaryMax: 1400000,
    skills: ["Java", "SQL"],
    links: {},
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

export class InMemoryProfileRepository implements ProfileRepository {
  private readonly profiles = new Map<string, ProfileRecord>();

  constructor(profiles: ProfileRecord[] = []) {
    for (const profile of profiles) {
      this.profiles.set(profile.userId, profile);
    }
  }

  async findById(userId: string): Promise<ProfileRecord | null> {
    return this.profiles.get(userId) ?? null;
  }

  async update(userId: string, patch: ProfilePatch): Promise<ProfileRecord | null> {
    const existing = this.profiles.get(userId);
    if (!existing) {
      return null;
    }
    const updated = {
      ...existing,
      ...patch,
      updatedAt: "2026-02-01T00:00:00.000Z",
    };
    this.profiles.set(userId, updated);
    return updated;
  }
}
