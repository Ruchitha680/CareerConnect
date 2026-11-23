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

export type RegisterDeviceTokenInput = z.infer<typeof registerDeviceTokenSchema>;
export type RecordEventInput = z.infer<typeof recordEventSchema>;
