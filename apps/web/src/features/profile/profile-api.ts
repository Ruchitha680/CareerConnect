import { apiFetch, authHeaders } from "../../lib/api";
import type { Profile, ProfilePatch } from "../../types/profile";

export function getProfile(userId: string, accessToken: string): Promise<Profile> {
  return apiFetch<Profile>(`/api/profiles/${encodeURIComponent(userId)}`, {
    headers: authHeaders(accessToken),
  });
}

export function updateProfile(
  userId: string,
  patch: ProfilePatch,
  accessToken: string,
): Promise<Profile> {
  return apiFetch<Profile>(`/api/profiles/${encodeURIComponent(userId)}`, {
    method: "PUT",
    body: JSON.stringify(patch),
    headers: authHeaders(accessToken),
  });
}
