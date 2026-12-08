import type { RequestHandler } from "express";
import type { JavaService } from "../services/java-service";
import type { NotificationService } from "../services/notification-service";
import { asyncHandler } from "../utils/async-handler";
import {
  notificationListQuerySchema,
  type RecordEventInput,
  type RegisterDeviceTokenInput,
} from "../validators/notification";

export function notificationController(service: NotificationService, javaService: JavaService) {
  const list: RequestHandler = asyncHandler(async (req, res) => {
    const query = notificationListQuerySchema.parse(req.query);
    res.json(await service.list(req.identity!.userId, query.limit, query.unreadOnly === "true"));
  });

  const unreadCount: RequestHandler = asyncHandler(async (req, res) => {
    res.json({ count: await service.unreadCount(req.identity!.userId) });
  });

  const markRead: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await service.markRead(req.identity!.userId, req.params.id ?? ""));
  });

  const markAllRead: RequestHandler = asyncHandler(async (req, res) => {
    res.json({ updated: await service.markAllRead(req.identity!.userId) });
  });

  const registerDeviceToken: RequestHandler = asyncHandler(async (req, res) => {
    const input = req.body as RegisterDeviceTokenInput;
    res
      .status(201)
      .json(await service.registerDeviceToken(req.identity!.userId, input.token, input.platform));
  });

  const removeDeviceToken: RequestHandler = asyncHandler(async (req, res) => {
    const removed = await service.removeDeviceToken(req.identity!.userId, req.params.token ?? "");
    res.json({ removed });
  });

  const recordEvent: RequestHandler = asyncHandler(async (req, res) => {
    const input = req.body as RecordEventInput;
    res
      .status(201)
      .json(await service.recordEvent(req.identity!.userId, input.eventType, input.metadata));
  });

  const analytics: RequestHandler = asyncHandler(async (_req, res) => {
    res.json(await service.analytics());
  });

  const syncReminders: RequestHandler = asyncHandler(async (req, res) => {
    const token = req.header("authorization")?.slice(7).trim() ?? "";
    const created = await service.syncReminders(req.identity!.userId, token, javaService);
    res.json({ created });
  });

  const listJobAlerts: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await service.listJobAlerts(req.identity!.userId));
  });

  const createJobAlert: RequestHandler = asyncHandler(async (req, res) => {
    res.status(201).json(await service.createJobAlert(req.identity!.userId, req.body));
  });

  const deleteJobAlert: RequestHandler = asyncHandler(async (req, res) => {
    await service.deleteJobAlert(req.identity!.userId, req.params.id ?? "");
    res.status(204).end();
  });

  const syncJobAlerts: RequestHandler = asyncHandler(async (req, res) => {
    const token = req.header("authorization")?.slice(7).trim() ?? "";
    const created = await service.syncJobAlerts(token, javaService);
    res.json({ created });
  });

  return {
    list,
    unreadCount,
    markRead,
    markAllRead,
    registerDeviceToken,
    removeDeviceToken,
    recordEvent,
    analytics,
    syncReminders,
    listJobAlerts,
    createJobAlert,
    deleteJobAlert,
    syncJobAlerts,
  };
}
