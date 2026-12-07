import { API_BASE_URL, JAVA_BASE_URL } from "./config";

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

export interface ApiRequestInit extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  baseUrl?: string;
  accessToken?: string | null;
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

function requestHeaders(
  customHeaders: Record<string, string> | undefined,
  accessToken: string | null | undefined,
  body: BodyInit | null | undefined,
): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (typeof FormData === "undefined" || !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (customHeaders) {
    Object.assign(headers, customHeaders);
  }
  return headers;
}

async function failedRequest(response: Response): Promise<ApiRequestError> {
  const body = (await response.json().catch(() => null)) as ErrorBody | null;
  return new ApiRequestError(
    body?.error?.code ?? "REQUEST_FAILED",
    body?.error?.message ?? `Request failed with status ${response.status}`,
    response.status,
  );
}

export async function apiRequest(path: string, init: ApiRequestInit = {}): Promise<Response> {
  const { baseUrl = API_BASE_URL, headers, accessToken, ...fetchInit } = init;
  const response = await fetch(`${baseUrl}${path}`, {
    ...fetchInit,
    headers: requestHeaders(headers, accessToken, fetchInit.body),
  });
  if (!response.ok) {
    throw await failedRequest(response);
  }
  return response;
}

export async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const response = await apiRequest(path, init);
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function javaFetch<T>(
  path: string,
  accessToken: string,
  init: Omit<ApiRequestInit, "baseUrl" | "accessToken"> = {},
): Promise<T> {
  return apiFetch<T>(path, { ...init, baseUrl: JAVA_BASE_URL, accessToken });
}

export interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

export function appendUpload(form: FormData, field: string, file: UploadFile): void {
  form.append(field, file as unknown as Blob);
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
