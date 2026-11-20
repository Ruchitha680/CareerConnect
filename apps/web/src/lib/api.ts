import { API_BASE_URL } from "./config";

export class ApiRequestError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

interface ApiRequestInit extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  baseUrl?: string;
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

export async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const { baseUrl = API_BASE_URL, headers: customHeaders, ...fetchInit } = init;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (customHeaders) {
    Object.assign(headers, customHeaders);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...fetchInit,
    credentials: "include",
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new ApiRequestError(
      body?.error?.code ?? "REQUEST_FAILED",
      body?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiRequestError || error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
