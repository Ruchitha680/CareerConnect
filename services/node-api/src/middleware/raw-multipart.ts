import type { RequestHandler } from "express";
import { BadRequestError, PayloadTooLargeError } from "../errors/app-error";

export function rawMultipart(maxBytes: number): RequestHandler {
  return (req, _res, next) => {
    const contentType = req.headers["content-type"] ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
      next(new BadRequestError("A multipart PDF upload is required"));
      return;
    }

    const declaredLength = Number(req.headers["content-length"]);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      req.resume();
      next(new PayloadTooLargeError());
      return;
    }

    const chunks: Buffer[] = [];
    let size = 0;
    let finished = false;

    req.on("data", (chunk: Buffer) => {
      if (finished) {
        return;
      }
      size += chunk.length;
      if (size > maxBytes) {
        finished = true;
        req.resume();
        next(new PayloadTooLargeError());
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (finished) {
        return;
      }
      finished = true;
      req.body = Buffer.concat(chunks);
      next();
    });

    req.on("error", (error: Error) => {
      if (finished) {
        return;
      }
      finished = true;
      next(error);
    });
  };
}
