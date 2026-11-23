import type { InterviewSession, ResumeAnalysis } from "../src/types/ai";

export const sampleAnalysis: ResumeAnalysis = {
  id: "analysis-1",
  userId: "10000000-0000-4000-8000-000000000001",
  fileName: "resume.pdf",
  objectKey: "resumes/10000000-0000-4000-8000-000000000001/abc.pdf",
  targetJobId: "20000000-0000-4000-8000-000000000001",
  extractedSkills: ["Java", "SQL"],
  experienceSummary: "3 years of experience stated.",
  score: 78,
  scoreBreakdown: [
    {
      section: "Skills",
      score: 30,
      maximum: 40,
      reason: "2 of 6 target skills found.",
    },
  ],
  missingSkills: ["Hibernate"],
  suggestions: ["Add Hibernate to the skills section."],
  provider: "offline",
  createdAt: "2026-11-20T10:00:00Z",
};

export const sampleSession: InterviewSession = {
  id: "session-1",
  userId: "10000000-0000-4000-8000-000000000001",
  category: "JAVA",
  level: "INTERMEDIATE",
  targetJobId: null,
  status: "IN_PROGRESS",
  questions: [
    {
      id: "q1",
      prompt: "What is the difference between an interface and an abstract class?",
      sampleAnswer: "An interface defines a contract; an abstract class can hold state.",
    },
  ],
  answers: [],
  averageScore: null,
  createdAt: "2026-11-20T10:00:00Z",
  updatedAt: "2026-11-20T10:00:00Z",
};
