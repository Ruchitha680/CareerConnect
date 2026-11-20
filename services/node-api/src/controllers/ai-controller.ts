import type { Request } from "express";
import { BadRequestError } from "../errors/app-error";
import type { AiService } from "../services/ai-service";
import { asyncHandler } from "../utils/async-handler";
import {
  analyseQuerySchema,
  answerInputSchema,
  historyIdSchema,
  questionInputSchema,
} from "../validators/ai";

function forwardedToken(req: Request): string {
  const header = req.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function sanitizeFileName(value: string): string {
  return (
    value
      .replace(/["\r\n\\/;]/g, "")
      .replace(/\s+/g, "_")
      .slice(0, 200) || "resume.pdf"
  );
}

function fileNameFromMultipart(body: Buffer): string {
  const header = body.subarray(0, 2048).toString("utf8");
  const match = /filename="([^"]+)"/.exec(header) ?? /filename=([^;\r\n]+)/.exec(header);
  return sanitizeFileName(match?.[1] ?? "resume.pdf");
}

export function aiController(service: AiService) {
  return {
    analyseResume: asyncHandler(async (req, res) => {
      const input = analyseQuerySchema.parse(req.query);
      if (!Buffer.isBuffer(req.body)) {
        throw new BadRequestError("A multipart PDF upload is required");
      }
      const analysis = await service.analyseResume(
        {
          body: req.body,
          contentType: String(req.headers["content-type"] ?? ""),
          fileName: fileNameFromMultipart(req.body),
        },
        input,
        forwardedToken(req),
        req.requestId,
      );
      res.json(analysis);
    }),

    listResumes: asyncHandler(async (req, res) => {
      res.json(await service.listResumes(forwardedToken(req), req.requestId));
    }),

    getResume: asyncHandler(async (req, res) => {
      const id = historyIdSchema.parse(req.params.id);
      res.json(await service.getResume(id, forwardedToken(req), req.requestId));
    }),

    getResumeFile: asyncHandler(async (req, res) => {
      const id = historyIdSchema.parse(req.params.id);
      const file = await service.getResumeFile(id, forwardedToken(req), req.requestId);
      res.setHeader("Content-Type", file.contentType);
      res.setHeader("Content-Disposition", `inline; filename="${sanitizeFileName(file.fileName)}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.send(file.content);
    }),

    generateQuestions: asyncHandler(async (req, res) => {
      const input = questionInputSchema.parse(req.body);
      res.json(await service.generateQuestions(input, forwardedToken(req), req.requestId));
    }),

    listSessions: asyncHandler(async (req, res) => {
      res.json(await service.listSessions(forwardedToken(req), req.requestId));
    }),

    getSession: asyncHandler(async (req, res) => {
      const id = historyIdSchema.parse(req.params.id);
      res.json(await service.getSession(id, forwardedToken(req), req.requestId));
    }),

    submitAnswer: asyncHandler(async (req, res) => {
      const id = historyIdSchema.parse(req.params.id);
      const input = answerInputSchema.parse(req.body);
      res.json(await service.submitAnswer(id, input, forwardedToken(req), req.requestId));
    }),
  };
}
