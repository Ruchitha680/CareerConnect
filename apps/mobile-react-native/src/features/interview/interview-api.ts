import { apiFetch } from "../../lib/api";
import type { AnswerInput, InterviewSession, QuestionInput } from "../../types/ai";

export function generateQuestions(
  input: QuestionInput,
  accessToken: string,
): Promise<InterviewSession> {
  return apiFetch<InterviewSession>("/api/interviews/questions", {
    method: "POST",
    body: JSON.stringify(input),
    accessToken,
  });
}

export function listSessions(accessToken: string): Promise<InterviewSession[]> {
  return apiFetch<InterviewSession[]>("/api/interviews", { accessToken });
}

export function getSession(id: string, accessToken: string): Promise<InterviewSession> {
  return apiFetch<InterviewSession>(`/api/interviews/${encodeURIComponent(id)}`, { accessToken });
}

export function submitAnswer(
  id: string,
  input: AnswerInput,
  accessToken: string,
): Promise<InterviewSession> {
  return apiFetch<InterviewSession>(`/api/interviews/${encodeURIComponent(id)}/answers`, {
    method: "POST",
    body: JSON.stringify(input),
    accessToken,
  });
}
