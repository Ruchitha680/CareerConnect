import type {
  ActivityEventRecord,
  DevicePlatform,
  DeviceTokenRecord,
  EngagementAnalytics,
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
}
