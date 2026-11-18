import type { RequestHandler } from "express";
import type { ProfilePatch } from "../models/profile";
import type { ProfileService } from "../services/profile-service";
import { asyncHandler } from "../utils/async-handler";

export function profileController(service: ProfileService) {
  const get: RequestHandler = asyncHandler(async (req, res) => {
    const profile = await service.get(req.params.id ?? "", req.identity!);
    res.json(profile);
  });

  const replace: RequestHandler = asyncHandler(async (req, res) => {
    const profile = await service.replace(
      req.params.id ?? "",
      req.body as ProfilePatch,
      req.identity!,
    );
    res.json(profile);
  });

  return { get, replace };
}
