import { apiFetch } from "../../lib/api";
import type { Profile, ProfilePatch } from "../../types/profile";

export function getProfile(userId: string, accessToken: string): Promise<Profile> {
  return apiFetch<Profile>(`/api/profiles/${encodeURIComponent(userId)}`, { accessToken });
}

export function updateProfile(
  userId: string,
  patch: ProfilePatch,
  accessToken: string,
): Promise<Profile> {
  return apiFetch<Profile>(`/api/profiles/${encodeURIComponent(userId)}`, {
    method: "PUT",
    body: JSON.stringify(patch),
    accessToken,
  });
}
