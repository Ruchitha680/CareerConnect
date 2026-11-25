import type { Env } from "../config/env";
import { NotFoundError } from "../errors/app-error";
import type {
  ActivityEventRecord,
  DevicePlatform,
  DeviceTokenRecord,
  EngagementAnalytics,
  NotificationInput,
  NotificationRecord,
} from "../models/notification";
import type { NotificationRepository } from "../repositories/notification-repository";
import type { ProfileRepository } from "../repositories/profile-repository";
import { createDeliveryAdapters, type DeliveryAdapter } from "./delivery";
import type { ApplicationRecord, InterviewRecord, JavaService } from "./java-service";
import { findDueReminders } from "./reminders";
import type { Logger } from "pino";

export interface NotificationServiceDependencies {
  repository: NotificationRepository;
  profileRepository: ProfileRepository;
  env: Env;
  logger: Logger;
  adapters?: DeliveryAdapter[];
}

export class NotificationService {
  private readonly adapters: DeliveryAdapter[];

  constructor(private readonly dependencies: NotificationServiceDependencies) {
    this.adapters =
      dependencies.adapters ?? createDeliveryAdapters(dependencies.env, dependencies.logger);
  }

  async publish(input: NotificationInput): Promise<NotificationRecord> {
    const existing = input.dedupeKey
      ? await this.dependencies.repository.findByDedupeKey(input.userId, input.dedupeKey)
      : null;
    if (existing) {
      return existing;
    }

    const notification = await this.dependencies.repository.create(input);
    const profile = await this.dependencies.profileRepository.findById(input.userId);
    const devices = await this.dependencies.repository.listDeviceTokens(input.userId);
    const message = {
      userId: input.userId,
      email: profile?.email ?? null,
      title: input.title,
      body: input.body,
      data: notification.data,
      devices,
    };

    for (const adapter of this.adapters) {
      try {
        await adapter.send(message);
      } catch (error) {
        this.dependencies.logger.warn(
          {
            adapter: adapter.name,
            notificationId: notification.id,
            error: error instanceof Error ? error.message : String(error),
          },
          "notification delivery failed",
        );
      }
    }
    return notification;
  }

  async notifyApplicationStatus(record: ApplicationRecord): Promise<NotificationRecord> {
    return this.publish({
      userId: record.seekerId,
      type: "APPLICATION_STATUS",
      title: "Application update",
      body: `${record.jobTitle} moved to ${record.status}`,
      data: { applicationId: record.id, jobId: record.jobId, status: record.status },
      dedupeKey: `application:${record.id}:${record.status}`,
    });
  }

  async notifyInterview(
    record: InterviewRecord,
    action: "scheduled" | "updated" | "cancelled" = "scheduled",
  ): Promise<NotificationRecord> {
    return this.publish({
      userId: record.seekerId,
      type: "APPLICATION_STATUS",
      title: `Interview ${action}`,
      body: `${record.jobTitle} at ${record.scheduledAt}`,
      data: { interviewId: record.id, status: record.status, action },
      dedupeKey: `interview:${record.id}:${action}:${record.updatedAt}`,
    });
  }

  async syncReminders(
    seekerId: string,
    token: string,
    javaService: JavaService,
    now: Date = new Date(),
  ): Promise<number> {
    const interviews = await javaService.getInterviews(seekerId, token);
    let created = 0;
    for (const interview of findDueReminders(interviews, now)) {
      const dedupeKey = `interview-reminder:${interview.id}:${interview.scheduledAt}`;
      const existing = await this.dependencies.repository.findByDedupeKey(seekerId, dedupeKey);
      if (existing) {
        continue;
      }
      await this.publish({
        userId: seekerId,
        type: "INTERVIEW_REMINDER",
        title: "Interview coming up",
        body: `${interview.jobTitle} starts at ${interview.scheduledAt}`,
        data: { interviewId: interview.id, scheduledAt: interview.scheduledAt },
        dedupeKey,
      });
      created += 1;
    }
    return created;
  }

  list(userId: string, limit: number, unreadOnly: boolean): Promise<NotificationRecord[]> {
    return this.dependencies.repository.listForUser(userId, limit, unreadOnly);
  }

  unreadCount(userId: string): Promise<number> {
    return this.dependencies.repository.countUnread(userId);
  }

  async markRead(userId: string, notificationId: string): Promise<NotificationRecord> {
    const record = await this.dependencies.repository.markRead(userId, notificationId);
    if (!record) {
      throw new NotFoundError("Notification not found");
    }
    return record;
  }

  markAllRead(userId: string): Promise<number> {
    return this.dependencies.repository.markAllRead(userId);
  }

  registerDeviceToken(
    userId: string,
    token: string,
    platform: DevicePlatform,
  ): Promise<DeviceTokenRecord> {
    return this.dependencies.repository.registerDeviceToken(userId, token, platform);
  }

  removeDeviceToken(userId: string, token: string): Promise<boolean> {
    return this.dependencies.repository.removeDeviceToken(userId, token);
  }

  recordEvent(
    userId: string,
    eventType: string,
    metadata: Record<string, unknown>,
  ): Promise<ActivityEventRecord> {
    return this.dependencies.repository.recordEvent(userId, eventType, metadata);
  }

  analytics(): Promise<EngagementAnalytics> {
    return this.dependencies.repository.analytics();
  }
}
