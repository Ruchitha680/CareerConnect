import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  PayloadTooLargeError,
  ServiceUnavailableError,
  UnauthorizedError,
} from "../errors/app-error";

export interface ScorePart {
  section: string;
  score: number;
  maximum: number;
  reason: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  fileName: string;
  objectKey: string;
  targetJobId: string | null;
  extractedSkills: string[];
  experienceSummary: string;
  score: number;
  scoreBreakdown: ScorePart[];
  missingSkills: string[];
  suggestions: string[];
  provider: string;
  createdAt: string;
}

export interface AnalyseInput {
  targetJobId?: string;
  targetDescription?: string;
}

export interface ResumeUpload {
  body: Buffer;
  contentType: string;
  fileName: string;
}

export interface DownloadedFile {
  contentType: string;
  fileName: string;
  content: Buffer;
}

export interface InterviewQuestion {
  id: string;
  prompt: string;
  sampleAnswer: string;
}

export interface InterviewAnswer {
  questionId: string;
  answer: string;
  score: number;
  feedback: string;
  missingKeywords: string[];
}

export interface InterviewSession {
  id: string;
  userId: string;
  category: string;
  level: string;
  targetJobId: string | null;
  status: string;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  averageScore: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionInput {
  category: string;
  level: string;
  targetJobId?: string;
  count?: number;
}

export interface AnswerInput {
  questionId: string;
  answer: string;
}

interface UpstreamErrorBody {
  error?: { code?: string; message?: string };
  message?: string;
}

export class AiService {
  constructor(
    private readonly baseUrl: string,
    private readonly maxUploadBytes: number,
  ) {}

  async analyseResume(
    upload: ResumeUpload,
    input: AnalyseInput,
    token: string,
    requestId?: string,
  ): Promise<ResumeAnalysis> {
    const form = new FormData();
    form.append(
      "file",
      new Blob([Uint8Array.from(upload.body)], { type: "application/pdf" }),
      upload.fileName,
    );
    if (input.targetJobId) {
      form.append("targetJobId", input.targetJobId);
    }
    if (input.targetDescription) {
      form.append("targetDescription", input.targetDescription);
    }
    return this.request<ResumeAnalysis>("/api/resumes/analyse", token, requestId, {
      method: "POST",
      body: form,
    });
  }

  async listResumes(token: string, requestId?: string): Promise<ResumeAnalysis[]> {
    return this.request<ResumeAnalysis[]>("/api/resumes", token, requestId);
  }

  async getResume(id: string, token: string, requestId?: string): Promise<ResumeAnalysis> {
    return this.request<ResumeAnalysis>(`/api/resumes/${encodeURIComponent(id)}`, token, requestId);
  }

  async getResumeFile(id: string, token: string, requestId?: string): Promise<DownloadedFile> {
    const response = await this.fetchUpstream(
      `/api/resumes/${encodeURIComponent(id)}/file`,
      token,
      requestId,
    );
    const disposition = response.headers.get("content-disposition") ?? "";
    const match = /filename="([^"]+)"/.exec(disposition);
    return {
      contentType: response.headers.get("content-type") ?? "application/pdf",
      fileName: match?.[1] ?? "resume.pdf",
      content: Buffer.from(await response.arrayBuffer()),
    };
  }

  async generateQuestions(
    input: QuestionInput,
    token: string,
    requestId?: string,
  ): Promise<InterviewSession> {
    return this.request<InterviewSession>("/api/interviews/questions", token, requestId, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async listSessions(token: string, requestId?: string): Promise<InterviewSession[]> {
    return this.request<InterviewSession[]>("/api/interviews", token, requestId);
  }

  async getSession(id: string, token: string, requestId?: string): Promise<InterviewSession> {
    return this.request<InterviewSession>(
      `/api/interviews/${encodeURIComponent(id)}`,
      token,
      requestId,
    );
  }

  async submitAnswer(
    id: string,
    input: AnswerInput,
    token: string,
    requestId?: string,
  ): Promise<InterviewSession> {
    return this.request<InterviewSession>(
      `/api/interviews/${encodeURIComponent(id)}/answers`,
      token,
      requestId,
      { method: "POST", body: JSON.stringify(input) },
    );
  }

  get uploadLimit(): number {
    return this.maxUploadBytes;
  }

  private async fetchUpstream(
    path: string,
    token: string,
    requestId?: string,
    init: RequestInit = {},
  ): Promise<Response> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          ...((init.headers as Record<string, string> | undefined) ?? {}),
          Authorization: `Bearer ${token}`,
          ...(requestId ? { "X-Request-Id": requestId } : {}),
        },
      });
    } catch {
      throw new ServiceUnavailableError();
    }

    if (!response.ok) {
      await this.throwUpstreamError(response);
    }
    return response;
  }

  private async request<T>(
    path: string,
    token: string,
    requestId?: string,
    init: RequestInit = {},
  ): Promise<T> {
    const response = await this.fetchUpstream(path, token, requestId, init);
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  private async throwUpstreamError(response: Response): Promise<never> {
    const body = (await response.json().catch(() => null)) as UpstreamErrorBody | null;
    const message =
      body?.error?.message ?? body?.message ?? `The AI service returned ${response.status}`;
    switch (response.status) {
      case 400:
      case 422:
        throw new BadRequestError(message);
      case 401:
        throw new UnauthorizedError(message);
      case 403:
        throw new ForbiddenError(message);
      case 404:
        throw new NotFoundError(message);
      case 409:
        throw new ConflictError(message);
      case 413:
        throw new PayloadTooLargeError(message);
      case 503:
        throw new ServiceUnavailableError(message);
      default:
        throw new AppError(502, "UPSTREAM_ERROR", message);
    }
  }
}
