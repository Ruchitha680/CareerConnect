import type { ApplicationStatus, InterviewStatus } from "@careerconnect/shared-types";
import type {
  Application,
  ApplicationNote,
  ApplyInput,
  Interview,
  InterviewInput,
  NoteInput,
} from "../../types/jobs";
import { javaFetch } from "../jobs/java-client";

export function applyToJob(input: ApplyInput, accessToken: string): Promise<Application> {
  return javaFetch<Application>("/api/applications", accessToken, {
    method: "POST",
    body: input,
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
    body: { status },
  });
}

export function listNotes(applicationId: string, accessToken: string): Promise<ApplicationNote[]> {
  return javaFetch<ApplicationNote[]>(
    `/api/applications/${encodeURIComponent(applicationId)}/notes`,
    accessToken,
  );
}

export function addNote(
  applicationId: string,
  input: NoteInput,
  accessToken: string,
): Promise<ApplicationNote> {
  return javaFetch<ApplicationNote>(
    `/api/applications/${encodeURIComponent(applicationId)}/notes`,
    accessToken,
    { method: "POST", body: input },
  );
}

export function listInterviews(seekerId: string, accessToken: string): Promise<Interview[]> {
  return javaFetch<Interview[]>(
    `/api/interviews/me?seekerId=${encodeURIComponent(seekerId)}`,
    accessToken,
  );
}

export function scheduleInterview(input: InterviewInput, accessToken: string): Promise<Interview> {
  return javaFetch<Interview>("/api/interviews", accessToken, {
    method: "POST",
    body: input,
  });
}

export function updateInterviewStatus(
  id: string,
  status: InterviewStatus,
  accessToken: string,
): Promise<Interview> {
  return javaFetch<Interview>(`/api/interviews/${encodeURIComponent(id)}/status`, accessToken, {
    method: "PATCH",
    body: { status },
  });
}
