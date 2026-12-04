import type { ApplicationStatus, InterviewStatus } from "@careerconnect/shared-types";
import { javaFetch } from "../../lib/api";
import type { Application, ApplyInput, Interview } from "../../types/jobs";

export function applyToJob(input: ApplyInput, accessToken: string): Promise<Application> {
  return javaFetch<Application>("/api/applications", accessToken, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listApplications(seekerId: string, accessToken: string): Promise<Application[]> {
  return javaFetch<Application[]>(
    `/api/applications/me?seekerId=${encodeURIComponent(seekerId)}`,
    accessToken,
  );
}

export function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  accessToken: string,
): Promise<Application> {
  return javaFetch<Application>(`/api/applications/${encodeURIComponent(id)}/status`, accessToken, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function listInterviews(seekerId: string, accessToken: string): Promise<Interview[]> {
  return javaFetch<Interview[]>(
    `/api/interviews/me?seekerId=${encodeURIComponent(seekerId)}`,
    accessToken,
  );
}

export function updateInterviewStatus(
  id: string,
  status: InterviewStatus,
  accessToken: string,
): Promise<Interview> {
  return javaFetch<Interview>(`/api/interviews/${encodeURIComponent(id)}/status`, accessToken, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
