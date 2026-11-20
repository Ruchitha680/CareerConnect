export type AiCategory = "JAVA" | "SPRING_BOOT" | "SQL" | "PYTHON" | "REACT" | "GENERAL";
export type AiLevel = "BASIC" | "INTERMEDIATE" | "ADVANCED";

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
  category: AiCategory;
  level: AiLevel;
  targetJobId: string | null;
  status: string;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  averageScore: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionInput {
  category: AiCategory;
  level: AiLevel;
  targetJobId?: string;
  count?: number;
}

export interface AnswerInput {
  questionId: string;
  answer: string;
}

export const AI_CATEGORIES: AiCategory[] = [
  "JAVA",
  "SPRING_BOOT",
  "SQL",
  "PYTHON",
  "REACT",
  "GENERAL",
];

export const AI_LEVELS: AiLevel[] = ["BASIC", "INTERMEDIATE", "ADVANCED"];

export const MAX_RESUME_BYTES = 10 * 1024 * 1024;
