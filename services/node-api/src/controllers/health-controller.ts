import type { RequestHandler } from "express";

export const health: RequestHandler = (_req, res) => {
  res.json({
    status: "ok",
    service: "node-api",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};
