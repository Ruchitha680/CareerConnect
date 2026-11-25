import { File, Paths } from "expo-file-system";
import { apiFetch, apiRequest, appendUpload } from "../../lib/api";
import type { UploadFile } from "../../lib/api";
import { API_BASE_URL } from "../../lib/config";
import type { AnalyseInput, ResumeAnalysis } from "../../types/ai";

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

export async function analyseResume(
  file: UploadFile,
  input: AnalyseInput,
  accessToken: string,
): Promise<ResumeAnalysis> {
  const form = new FormData();
  appendUpload(form, "file", file);
  const response = await apiRequest(analysePath(input), {
    method: "POST",
    body: form,
    accessToken,
  });
  return (await response.json()) as ResumeAnalysis;
}

export function listResumes(accessToken: string): Promise<ResumeAnalysis[]> {
  return apiFetch<ResumeAnalysis[]>("/api/resumes", { accessToken });
}

export function getResume(id: string, accessToken: string): Promise<ResumeAnalysis> {
  return apiFetch<ResumeAnalysis>(`/api/resumes/${encodeURIComponent(id)}`, { accessToken });
}

export async function downloadResumeFile(id: string, accessToken: string): Promise<string> {
  const destination = new File(Paths.cache, `resume-${id}.pdf`);
  const downloaded = await File.downloadFileAsync(
    `${API_BASE_URL}/api/resumes/${encodeURIComponent(id)}/file`,
    destination,
    { headers: { Authorization: `Bearer ${accessToken}` }, idempotent: true },
  );
  return downloaded.uri;
}
