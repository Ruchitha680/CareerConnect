import { javaFetch } from "../jobs/java-client";
import type { Company } from "../../types/jobs";

export function getCompany(id: string, accessToken: string): Promise<Company> {
  return javaFetch<Company>(`/api/companies/${encodeURIComponent(id)}`, accessToken);
}
