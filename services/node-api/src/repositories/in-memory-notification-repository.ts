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
import type { NotificationRepository } from "./notification-repository";

export class InMemoryNotificationRepository implements NotificationRepository {
  private readonly notifications: NotificationRecord[] = [];
  private readonly deviceTokens: DeviceTokenRecord[] = [];
  private readonly events: ActivityEventRecord[] = [];
  private notificationCounter = 0;
  private eventCounter = 0;
  private readonly jobAlerts: JobAlertRecord[] = [];
  private alertCounter = 0;

  async create(input: NotificationInput): Promise<NotificationRecord> {
    this.notificationCounter += 1;
    const record: NotificationRecord = {
      id: `notification-${this.notificationCounter}`,
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      data: { ...input.data, ...(input.dedupeKey ? { dedupeKey: input.dedupeKey } : {}) },
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    this.notifications.push(record);
    return record;
  }

  async findByDedupeKey(userId: string, dedupeKey: string): Promise<NotificationRecord | null> {
    return (
      this.notifications.find(
        (record) => record.userId === userId && record.data.dedupeKey === dedupeKey,
      ) ?? null
    );
  }

  async listForUser(
    userId: string,
    limit: number,
    unreadOnly: boolean,
  ): Promise<NotificationRecord[]> {
    return this.notifications
      .filter((record) => record.userId === userId && (!unreadOnly || record.readAt === null))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  async countUnread(userId: string): Promise<number> {
    return this.notifications.filter((record) => record.userId === userId && record.readAt === null)
      .length;
  }

  async markRead(userId: string, notificationId: string): Promise<NotificationRecord | null> {
    const record = this.notifications.find(
      (item) => item.id === notificationId && item.userId === userId,
    );
    if (!record) {
      return null;
    }
    record.readAt = new Date().toISOString();
    return record;
  }

  async markAllRead(userId: string): Promise<number> {
    let updated = 0;
    const now = new Date().toISOString();
    for (const record of this.notifications) {
      if (record.userId === userId && record.readAt === null) {
        record.readAt = now;
        updated += 1;
      }
    }
    return updated;
  }

  async registerDeviceToken(
    userId: string,
    token: string,
    platform: DevicePlatform,
  ): Promise<DeviceTokenRecord> {
    const existing = this.deviceTokens.find((record) => record.token === token);
    if (existing) {
      existing.userId = userId;
      existing.platform = platform;
      existing.createdAt = new Date().toISOString();
      return existing;
    }
    const record: DeviceTokenRecord = {
      userId,
      token,
      platform,
      createdAt: new Date().toISOString(),
    };
    this.deviceTokens.push(record);
    return record;
  }

  async listDeviceTokens(userId: string): Promise<DeviceTokenRecord[]> {
    return this.deviceTokens.filter((record) => record.userId === userId);
  }

  async removeDeviceToken(userId: string, token: string): Promise<boolean> {
    const index = this.deviceTokens.findIndex(
      (record) => record.token === token && record.userId === userId,
    );
    if (index < 0) {
      return false;
    }
    this.deviceTokens.splice(index, 1);
    return true;
  }

  async recordEvent(
    userId: string,
    eventType: string,
    metadata: Record<string, unknown>,
  ): Promise<ActivityEventRecord> {
    this.eventCounter += 1;
    const record: ActivityEventRecord = {
      id: `event-${this.eventCounter}`,
      userId,
      eventType,
      metadata,
      createdAt: new Date().toISOString(),
    };
    this.events.push(record);
    return record;
  }

  async listJobAlerts(userId: string): Promise<JobAlertRecord[]> {
    return this.jobAlerts
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async listActiveJobAlerts(): Promise<JobAlertRecord[]> {
    return this.jobAlerts.filter((a) => a.isActive);
  }
  async createJobAlert(userId: string, input: JobAlertInput): Promise<JobAlertRecord> {
    this.alertCounter += 1;
    const now = new Date().toISOString();
    const record: JobAlertRecord = {
      id: `alert-${this.alertCounter}`,
      userId,
      name: input.name,
      query: input.query ?? null,
      location: input.location ?? null,
      workMode: input.workMode ?? null,
      employmentType: input.employmentType ?? null,
      experienceLevel: input.experienceLevel ?? null,
      minSalary: input.minSalary ?? null,
      skills: input.skills ?? [],
      isActive: input.isActive ?? true,
      lastNotifiedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.jobAlerts.push(record);
    return record;
  }
  async deleteJobAlert(userId: string, alertId: string): Promise<boolean> {
    const i = this.jobAlerts.findIndex((a) => a.id === alertId && a.userId === userId);
    if (i < 0) return false;
    this.jobAlerts.splice(i, 1);
    return true;
  }
  async markJobAlertNotified(alertId: string, when: Date): Promise<void> {
    const a = this.jobAlerts.find((x) => x.id === alertId);
    if (a) {
      a.lastNotifiedAt = when.toISOString();
      a.updatedAt = when.toISOString();
    }
  }

  async analytics(): Promise<EngagementAnalytics> {
    const typeCounts = new Map<string, number>();
    for (const record of this.notifications) {
      typeCounts.set(record.type, (typeCounts.get(record.type) ?? 0) + 1);
    }

    const dayCounts = new Map<string, number>();
    const today = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const day = new Date(today);
      day.setUTCDate(today.getUTCDate() - offset);
      dayCounts.set(day.toISOString().slice(0, 10), 0);
    }
    for (const event of this.events) {
      const day = event.createdAt.slice(0, 10);
      if (dayCounts.has(day)) {
        dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
      }
    }

    return {
      notificationsTotal: this.notifications.length,
      unreadNotifications: this.notifications.filter((record) => record.readAt === null).length,
      deviceTokens: this.deviceTokens.length,
      notificationsByType: [...typeCounts.entries()].map(([key, count]) => ({ key, count })),
      eventsByDay: [...dayCounts.entries()].map(([key, count]) => ({ key, count })),
    };
  }
}
