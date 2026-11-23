export const NOTIFICATION_TYPES = [
  "APPLICATION_STATUS",
  "INTERVIEW_REMINDER",
  "NEW_JOB",
  "SYSTEM",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const DEVICE_PLATFORMS = ["WEB", "ANDROID", "IOS"] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export interface NotificationRecord {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  dedupeKey?: string;
}

export interface DeviceTokenRecord {
  userId: string;
  token: string;
  platform: DevicePlatform;
  createdAt: string;
}

export interface ActivityEventRecord {
  id: string;
  userId: string;
  eventType: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface NamedCount {
  key: string;
  count: number;
}

export interface EngagementAnalytics {
  notificationsTotal: number;
  unreadNotifications: number;
  deviceTokens: number;
  notificationsByType: NamedCount[];
  eventsByDay: NamedCount[];
}
