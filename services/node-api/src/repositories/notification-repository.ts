import type {
  ActivityEventRecord,
  DevicePlatform,
  DeviceTokenRecord,
  EngagementAnalytics,
  JobAlertInput,
  JobAlertRecord,
  NotificationInput,
  NotificationRecord,
} from "../models/notification";

export interface NotificationRepository {
  create(input: NotificationInput): Promise<NotificationRecord>;
  findByDedupeKey(userId: string, dedupeKey: string): Promise<NotificationRecord | null>;
  listForUser(userId: string, limit: number, unreadOnly: boolean): Promise<NotificationRecord[]>;
  countUnread(userId: string): Promise<number>;
  markRead(userId: string, notificationId: string): Promise<NotificationRecord | null>;
  markAllRead(userId: string): Promise<number>;
  registerDeviceToken(
    userId: string,
    token: string,
    platform: DevicePlatform,
  ): Promise<DeviceTokenRecord>;
  listDeviceTokens(userId: string): Promise<DeviceTokenRecord[]>;
  removeDeviceToken(userId: string, token: string): Promise<boolean>;
  recordEvent(
    userId: string,
    eventType: string,
    metadata: Record<string, unknown>,
  ): Promise<ActivityEventRecord>;
  analytics(): Promise<EngagementAnalytics>;

  listJobAlerts(userId: string): Promise<JobAlertRecord[]>;
  listActiveJobAlerts(): Promise<JobAlertRecord[]>;
  createJobAlert(userId: string, input: JobAlertInput): Promise<JobAlertRecord>;
  deleteJobAlert(userId: string, alertId: string): Promise<boolean>;
  markJobAlertNotified(alertId: string, when: Date): Promise<void>;
}
