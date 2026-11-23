import type { ApplicationStatus, InterviewStatus } from "@careerconnect/shared-types";
import { JAVA_BASE_URL } from "../../lib/config";
import { apiFetch } from "../../lib/api";
import type { Application, ApplyInput, Interview } from "../../types/jobs";

export function applyToJob(input: ApplyInput, accessToken: string): Promise<Application> {
  return apiFetch<Application>("/api/applications", {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listApplications(seekerId: string, accessToken: string): Promise<Application[]> {
  return apiFetch<Application[]>(`/api/applications/me?seekerId=${encodeURIComponent(seekerId)}`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
  });
}

export function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  accessToken: string,
): Promise<Application> {
  return apiFetch<Application>(`/api/applications/${encodeURIComponent(id)}/status`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function listInterviews(seekerId: string, accessToken: string): Promise<Interview[]> {
  return apiFetch<Interview[]>(`/api/interviews/me?seekerId=${encodeURIComponent(seekerId)}`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
  });
}

export function updateInterviewStatus(
  id: string,
  status: InterviewStatus,
  accessToken: string,
): Promise<Interview> {
  return apiFetch<Interview>(`/api/interviews/${encodeURIComponent(id)}/status`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
