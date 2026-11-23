import { apiFetch } from "../../lib/api";
import { JAVA_BASE_URL } from "../../lib/config";

interface JavaRequestInit {
  method?: string;
  body?: unknown;
}

export function javaFetch<T>(
  path: string,
  accessToken: string,
  init: JavaRequestInit = {},
): Promise<T> {
  return apiFetch<T>(path, {
    baseUrl: JAVA_BASE_URL,
    method: init.method,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
