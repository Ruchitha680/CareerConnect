import type { AiCategory, AiLevel } from "@careerconnect/shared-types";

export type {
  AiCategory,
  AiLevel,
  AnalyseInput,
  AnswerInput,
  InterviewAnswer,
  InterviewQuestion,
  InterviewSession,
  QuestionInput,
  ResumeAnalysis,
  ScorePart,
} from "@careerconnect/shared-types";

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
