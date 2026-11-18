import type { ProfilePatch, ProfileRecord } from "../models/profile";

export interface ProfileRepository {
  findById(userId: string): Promise<ProfileRecord | null>;
  update(userId: string, patch: ProfilePatch): Promise<ProfileRecord | null>;
}
