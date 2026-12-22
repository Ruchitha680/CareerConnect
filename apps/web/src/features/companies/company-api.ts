import { javaFetch } from "../jobs/java-client";
import type { Company, CompanyReview, CompanyReviewInput, CompanyReviews } from "../../types/jobs";

export function getCompany(id: string, accessToken: string): Promise<Company> {
  return javaFetch<Company>(`/api/companies/${encodeURIComponent(id)}`, accessToken);
}

export function listCompanyReviews(id: string, accessToken: string): Promise<CompanyReviews> {
  return javaFetch<CompanyReviews>(`/api/companies/${encodeURIComponent(id)}/reviews`, accessToken);
}

export function createCompanyReview(
  id: string,
  input: CompanyReviewInput,
  accessToken: string,
): Promise<CompanyReview> {
  return javaFetch<CompanyReview>(`/api/companies/${encodeURIComponent(id)}/reviews`, accessToken, {
    method: "POST",
    body: input,
  });
}

export function updateMyCompanyReview(
  id: string,
  input: CompanyReviewInput,
  accessToken: string,
): Promise<CompanyReview> {
  return javaFetch<CompanyReview>(
    `/api/companies/${encodeURIComponent(id)}/reviews/me`,
    accessToken,
    {
      method: "PUT",
      body: input,
    },
  );
}

export function deleteMyCompanyReview(id: string, accessToken: string): Promise<void> {
  return javaFetch<void>(`/api/companies/${encodeURIComponent(id)}/reviews/me`, accessToken, {
    method: "DELETE",
  });
}
