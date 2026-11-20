import { apiFetch, apiFetchBlob } from "../../lib/api";
import type { AnalyseInput, ResumeAnalysis } from "../../types/ai";

function authHeaders(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}` };
}

function analysePath(input: AnalyseInput): string {
  const params = new URLSearchParams();
  if (input.targetJobId) {
    params.set("targetJobId", input.targetJobId);
  }
  if (input.targetDescription) {
    params.set("targetDescription", input.targetDescription);
  }
  const query = params.toString();
  return query ? `/api/resumes/analyse?${query}` : "/api/resumes/analyse";
}

export function analyseResume(
  file: File,
  input: AnalyseInput,
  accessToken: string,
): Promise<ResumeAnalysis> {
  const form = new FormData();
  form.append("file", file);
  return apiFetch<ResumeAnalysis>(analysePath(input), {
    method: "POST",
    body: form,
    headers: authHeaders(accessToken),
  });
}

export function listResumes(accessToken: string): Promise<ResumeAnalysis[]> {
  return apiFetch<ResumeAnalysis[]>("/api/resumes", { headers: authHeaders(accessToken) });
}

export function getResume(id: string, accessToken: string): Promise<ResumeAnalysis> {
  return apiFetch<ResumeAnalysis>(`/api/resumes/${encodeURIComponent(id)}`, {
    headers: authHeaders(accessToken),
  });
}

export function downloadResumeFile(id: string, accessToken: string): Promise<Blob> {
  return apiFetchBlob(`/api/resumes/${encodeURIComponent(id)}/file`, {
    headers: authHeaders(accessToken),
  });
}
