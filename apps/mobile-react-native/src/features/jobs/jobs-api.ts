import type {
  Company,
  CompanyReview,
  CompanyReviewInput,
  CompanyReviews,
  JobFilters,
  Job,
  PagedJobs,
} from "../../types/jobs";
import { JAVA_BASE_URL } from "../../lib/config";
import { apiFetch, javaFetch } from "../../lib/api";

function buildQuery(filters: JobFilters): string {
  const params = new URLSearchParams();
  const values: Array<[string, string | number | undefined]> = [
    ["query", filters.query],
    ["location", filters.location],
    ["workMode", filters.workMode],
    ["employmentType", filters.employmentType],
    ["experienceLevel", filters.experienceLevel],
    ["minSalary", filters.minSalary],
    ["maxSalary", filters.maxSalary],
    ["page", filters.page],
    ["size", filters.size],
  ];

  for (const [key, value] of values) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  for (const skill of filters.skills ?? []) {
    if (skill.trim()) {
      params.append("skills", skill.trim());
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function searchJobs(filters: JobFilters, accessToken: string): Promise<PagedJobs> {
  return javaFetch<PagedJobs>(`/api/jobs${buildQuery(filters)}`, accessToken);
}

export function getJob(id: string, accessToken: string): Promise<Job> {
  return javaFetch<Job>(`/api/jobs/${encodeURIComponent(id)}`, accessToken);
}

export function listSavedJobs(userId: string, accessToken: string): Promise<Job[]> {
  return javaFetch<Job[]>(`/api/jobs/saved?userId=${encodeURIComponent(userId)}`, accessToken);
}

export function saveJob(jobId: string, userId: string, accessToken: string): Promise<void> {
  return javaFetch<void>(
    `/api/jobs/${encodeURIComponent(jobId)}/save?userId=${encodeURIComponent(userId)}`,
    accessToken,
    { method: "POST" },
  );
}

export function unsaveJob(jobId: string, userId: string, accessToken: string): Promise<void> {
  return javaFetch<void>(
    `/api/jobs/${encodeURIComponent(jobId)}/save?userId=${encodeURIComponent(userId)}`,
    accessToken,
    { method: "DELETE" },
  );
}

export function getCompany(id: string, accessToken: string): Promise<Company> {
  return apiFetch<Company>(`/api/companies/${encodeURIComponent(id)}`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
  });
}

export function listCompanyReviews(id: string, accessToken: string): Promise<CompanyReviews> {
  return apiFetch<CompanyReviews>(`/api/companies/${encodeURIComponent(id)}/reviews`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
  });
}

export function createCompanyReview(
  id: string,
  input: CompanyReviewInput,
  accessToken: string,
): Promise<CompanyReview> {
  return apiFetch<CompanyReview>(`/api/companies/${encodeURIComponent(id)}/reviews`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateMyCompanyReview(
  id: string,
  input: CompanyReviewInput,
  accessToken: string,
): Promise<CompanyReview> {
  return apiFetch<CompanyReview>(`/api/companies/${encodeURIComponent(id)}/reviews/me`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteMyCompanyReview(id: string, accessToken: string): Promise<void> {
  return apiFetch<void>(`/api/companies/${encodeURIComponent(id)}/reviews/me`, {
    baseUrl: JAVA_BASE_URL,
    accessToken,
    method: "DELETE",
  });
}
