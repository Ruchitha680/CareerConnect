import { Router } from "express";
import { notificationController } from "../controllers/notification-controller";
import { requireIdentity } from "../middleware/require-identity";
import { requireRole } from "../middleware/require-role";
import { validateBody } from "../middleware/validate";
import type { TokenService } from "../security/token-service";
import type { JavaService } from "../services/java-service";
import type { NotificationService } from "../services/notification-service";
import {
  jobAlertSchema,
  recordEventSchema,
  registerDeviceTokenSchema,
} from "../validators/notification";

export function notificationRoutes(
  tokenService: TokenService,
  service: NotificationService,
  javaService: JavaService,
): Router {
  const router = Router();
  const controller = notificationController(service, javaService);

  router.use(requireIdentity(tokenService));
  router.get("/", controller.list);
  router.get("/unread-count", controller.unreadCount);
  router.get("/analytics", requireRole("ADMIN"), controller.analytics);
  router.patch("/read-all", controller.markAllRead);
  router.patch("/:id/read", controller.markRead);
  router.post(
    "/device-tokens",
    validateBody(registerDeviceTokenSchema),
    controller.registerDeviceToken,
  );
  router.delete("/device-tokens/:token", controller.removeDeviceToken);
  router.post("/events", validateBody(recordEventSchema), controller.recordEvent);
  router.post("/reminders/sync", controller.syncReminders);
  router.get("/job-alerts", controller.listJobAlerts);
  router.post("/job-alerts", validateBody(jobAlertSchema), controller.createJobAlert);
  router.delete("/job-alerts/:id", controller.deleteJobAlert);
  router.post("/job-alerts/sync", controller.syncJobAlerts);

  return router;
}
