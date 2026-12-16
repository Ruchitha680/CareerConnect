import { z } from "zod";
import { DEVICE_PLATFORMS } from "../models/notification";

export const registerDeviceTokenSchema = z
  .object({
    token: z.string().trim().min(10).max(2048),
    platform: z.enum(DEVICE_PLATFORMS),
  })
  .strict();

export const recordEventSchema = z
  .object({
    eventType: z.string().trim().min(1).max(100),
    metadata: z.record(z.string(), z.unknown()).default({}),
  })
  .strict();

export const notificationListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  unreadOnly: z.enum(["true", "false"]).default("false"),
});

export const jobAlertSchema = z.object({
  name: z.string().trim().min(1).max(80),
  query: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  workMode: z.enum(["ONSITE", "REMOTE", "HYBRID"]).optional().nullable(),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"])
    .optional()
    .nullable(),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD"]).optional().nullable(),
  minSalary: z.number().int().min(0).optional().nullable(),
  skills: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  isActive: z.boolean().optional(),
});

export type RegisterDeviceTokenInput = z.infer<typeof registerDeviceTokenSchema>;
export type RecordEventInput = z.infer<typeof recordEventSchema>;
export type JobAlertInputBody = z.infer<typeof jobAlertSchema>;
