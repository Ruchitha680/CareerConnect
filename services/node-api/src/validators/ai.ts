import { z } from "zod";

export const analyseQuerySchema = z
  .object({
    targetJobId: z.string().uuid().optional(),
    targetDescription: z.string().max(5000).optional(),
  })
  .strict();

export const questionInputSchema = z
  .object({
    category: z.string().min(1).max(40),
    level: z.string().min(1).max(40),
    targetJobId: z.string().uuid().optional(),
    count: z.number().int().min(1).max(10).optional(),
  })
  .strict();

export const answerInputSchema = z
  .object({
    questionId: z.string().min(1).max(100),
    answer: z.string().min(20).max(4000),
  })
  .strict();

export const historyIdSchema = z.string().min(1).max(100);
