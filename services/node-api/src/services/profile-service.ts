import { ForbiddenError, NotFoundError } from "../errors/app-error";
import { toProfileResponse, type ProfileResponse } from "../models/profile";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { Identity } from "../types/express";
import type { ProfilePatch } from "../models/profile";

export class ProfileService {
  constructor(private readonly repository: ProfileRepository) {}

  async get(userId: string, identity: Identity): Promise<ProfileResponse> {
    this.assertCanAccess(userId, identity);
    const profile = await this.repository.findById(userId);
    if (!profile) {
      throw new NotFoundError(`Profile not found: ${userId}`);
    }
    return toProfileResponse(profile);
  }

  async replace(userId: string, patch: ProfilePatch, identity: Identity): Promise<ProfileResponse> {
    this.assertCanAccess(userId, identity);
    const profile = await this.repository.update(userId, patch);
    if (!profile) {
      throw new NotFoundError(`Profile not found: ${userId}`);
    }
    return toProfileResponse(profile);
  }

  private assertCanAccess(userId: string, identity: Identity): void {
    if (identity.userId !== userId && !identity.roles.includes("ADMIN")) {
      throw new ForbiddenError("You can only access your own profile");
    }
  }
}
