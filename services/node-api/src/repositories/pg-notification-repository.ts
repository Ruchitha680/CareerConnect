import type { Pool } from "pg";
import type {
  ActivityEventRecord,
  DevicePlatform,
  DeviceTokenRecord,
  EngagementAnalytics,
  JobAlertInput,
  JobAlertRecord,
  NamedCount,
  NotificationInput,
  NotificationRecord,
  NotificationType,
} from "../models/notification";
import type { NotificationRepository } from "./notification-repository";

interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: Date | null;
  created_at: Date;
}

interface DeviceTokenRow {
  user_id: string;
  token: string;
  platform: string;
  created_at: Date;
}

interface ActivityEventRow {
  id: string | number;
  user_id: string | null;
  event_type: string;
  metadata: Record<string, unknown>;
  created_at: Date;
}

interface JobAlertRow {
  id: string;
  user_id: string;
  name: string;
  query: string | null;
  location: string | null;
  work_mode: string | null;
  employment_type: string | null;
  experience_level: string | null;
  min_salary: number | null;
  skills: string[] | null;
  is_active: boolean;
  last_notified_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

function mapJobAlert(row: JobAlertRow): JobAlertRecord {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    query: row.query,
    location: row.location,
    workMode: row.work_mode,
    employmentType: row.employment_type,
    experienceLevel: row.experience_level,
    minSalary: row.min_salary,
    skills: row.skills ?? [],
    isActive: row.is_active,
    lastNotifiedAt: row.last_notified_at ? row.last_notified_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

interface CountRow {
  key: string;
  count: number;
}

function mapNotification(row: NotificationRow): NotificationRecord {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type as NotificationType,
    title: row.title,
    body: row.body,
    data: row.data ?? {},
    readAt: row.read_at ? row.read_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

function mapDeviceToken(row: DeviceTokenRow): DeviceTokenRecord {
  return {
    userId: row.user_id,
    token: row.token,
    platform: row.platform as DevicePlatform,
    createdAt: row.created_at.toISOString(),
  };
}

function mapActivityEvent(row: ActivityEventRow): ActivityEventRecord {
  return {
    id: String(row.id),
    userId: row.user_id ?? "",
    eventType: row.event_type,
    metadata: row.metadata ?? {},
    createdAt: row.created_at.toISOString(),
  };
}

export class PgNotificationRepository implements NotificationRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: NotificationInput): Promise<NotificationRecord> {
    const data = {
      ...input.data,
      ...(input.dedupeKey ? { dedupeKey: input.dedupeKey } : {}),
    };
    const result = await this.pool.query<NotificationRow>(
      `INSERT INTO engagement.notifications (user_id, type, title, body, data)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING id, user_id, type, title, body, data, read_at, created_at`,
      [input.userId, input.type, input.title, input.body, JSON.stringify(data)],
    );
    return mapNotification(result.rows[0]!);
  }

  async findByDedupeKey(userId: string, dedupeKey: string): Promise<NotificationRecord | null> {
    const result = await this.pool.query<NotificationRow>(
      `SELECT id, user_id, type, title, body, data, read_at, created_at
       FROM engagement.notifications
       WHERE user_id = $1 AND data->>'dedupeKey' = $2
       ORDER BY created_at DESC LIMIT 1`,
      [userId, dedupeKey],
    );
    const row = result.rows[0];
    return row ? mapNotification(row) : null;
  }

  async listForUser(
    userId: string,
    limit: number,
    unreadOnly: boolean,
  ): Promise<NotificationRecord[]> {
    const result = await this.pool.query<NotificationRow>(
      `SELECT id, user_id, type, title, body, data, read_at, created_at
       FROM engagement.notifications
       WHERE user_id = $1 AND ($2::boolean = false OR read_at IS NULL)
       ORDER BY created_at DESC LIMIT $3`,
      [userId, unreadOnly, limit],
    );
    return result.rows.map(mapNotification);
  }

  async countUnread(userId: string): Promise<number> {
    const result = await this.pool.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM engagement.notifications
       WHERE user_id = $1 AND read_at IS NULL`,
      [userId],
    );
    return result.rows[0]?.count ?? 0;
  }

  async markRead(userId: string, notificationId: string): Promise<NotificationRecord | null> {
    const result = await this.pool.query<NotificationRow>(
      `UPDATE engagement.notifications SET read_at = now()
       WHERE id = $1 AND user_id = $2
       RETURNING id, user_id, type, title, body, data, read_at, created_at`,
      [notificationId, userId],
    );
    const row = result.rows[0];
    return row ? mapNotification(row) : null;
  }

  async markAllRead(userId: string): Promise<number> {
    const result = await this.pool.query(
      `UPDATE engagement.notifications SET read_at = now()
       WHERE user_id = $1 AND read_at IS NULL`,
      [userId],
    );
    return result.rowCount ?? 0;
  }

  async registerDeviceToken(
    userId: string,
    token: string,
    platform: DevicePlatform,
  ): Promise<DeviceTokenRecord> {
    const result = await this.pool.query<DeviceTokenRow>(
      `INSERT INTO engagement.device_tokens (user_id, platform, token)
       VALUES ($1, $2, $3)
       ON CONFLICT (token) DO UPDATE
        SET user_id = EXCLUDED.user_id, platform = EXCLUDED.platform, created_at = now()
        RETURNING user_id, token, platform, created_at`,
      [userId, platform, token],
    );
    return mapDeviceToken(result.rows[0]!);
  }

  async listDeviceTokens(userId: string): Promise<DeviceTokenRecord[]> {
    const result = await this.pool.query<DeviceTokenRow>(
      `SELECT user_id, token, platform, created_at FROM engagement.device_tokens WHERE user_id = $1`,
      [userId],
    );
    return result.rows.map(mapDeviceToken);
  }

  async removeDeviceToken(userId: string, token: string): Promise<boolean> {
    const result = await this.pool.query(
      `DELETE FROM engagement.device_tokens WHERE user_id = $1 AND token = $2`,
      [userId, token],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async recordEvent(
    userId: string,
    eventType: string,
    metadata: Record<string, unknown>,
  ): Promise<ActivityEventRecord> {
    const result = await this.pool.query<ActivityEventRow>(
      `INSERT INTO engagement.activity_events (user_id, event_type, metadata)
       VALUES ($1, $2, $3::jsonb)
       RETURNING id, user_id, event_type, metadata, created_at`,
      [userId, eventType, JSON.stringify(metadata)],
    );
    return mapActivityEvent(result.rows[0]!);
  }

  async analytics(): Promise<EngagementAnalytics> {
    const [types, totals, devices, days] = await Promise.all([
      this.pool.query<CountRow>(
        `SELECT type AS key, count(*)::int AS count
         FROM engagement.notifications GROUP BY type ORDER BY type`,
      ),
      this.pool.query<{ total: number; unread: number }>(
        `SELECT count(*)::int AS total,
                count(*) FILTER (WHERE read_at IS NULL)::int AS unread
         FROM engagement.notifications`,
      ),
      this.pool.query<{ count: number }>(
        `SELECT count(*)::int AS count FROM engagement.device_tokens`,
      ),
      this.pool.query<CountRow>(
        `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS key,
                count(*)::int AS count
         FROM engagement.activity_events
         WHERE created_at >= now() - interval '6 days'
         GROUP BY 1 ORDER BY 1`,
      ),
    ]);

    const dayCounts = new Map<string, number>();
    const today = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const day = new Date(today);
      day.setUTCDate(today.getUTCDate() - offset);
      dayCounts.set(day.toISOString().slice(0, 10), 0);
    }
    for (const row of days.rows) {
      if (dayCounts.has(row.key)) {
        dayCounts.set(row.key, row.count);
      }
    }

    const notificationsByType: NamedCount[] = types.rows.map((row) => ({
      key: row.key,
      count: row.count,
    }));
    const eventsByDay: NamedCount[] = [...dayCounts.entries()].map(([key, count]) => ({
      key,
      count,
    }));

    return {
      notificationsTotal: totals.rows[0]?.total ?? 0,
      unreadNotifications: totals.rows[0]?.unread ?? 0,
      deviceTokens: devices.rows[0]?.count ?? 0,
      notificationsByType,
      eventsByDay,
    };
  }

  async listJobAlerts(userId: string): Promise<JobAlertRecord[]> {
    const result = await this.pool.query<JobAlertRow>(
      `SELECT * FROM engagement.saved_job_searches WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map(mapJobAlert);
  }

  async listActiveJobAlerts(): Promise<JobAlertRecord[]> {
    const result = await this.pool.query<JobAlertRow>(
      `SELECT * FROM engagement.saved_job_searches WHERE is_active = true ORDER BY created_at DESC`,
    );
    return result.rows.map(mapJobAlert);
  }

  async createJobAlert(userId: string, input: JobAlertInput): Promise<JobAlertRecord> {
    const result = await this.pool.query<JobAlertRow>(
      `INSERT INTO engagement.saved_job_searches
        (user_id, name, query, location, work_mode, employment_type, experience_level, min_salary, skills, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        userId,
        input.name,
        input.query ?? null,
        input.location ?? null,
        input.workMode ?? null,
        input.employmentType ?? null,
        input.experienceLevel ?? null,
        input.minSalary ?? null,
        input.skills ?? [],
        input.isActive ?? true,
      ],
    );
    return mapJobAlert(result.rows[0]!);
  }

  async deleteJobAlert(userId: string, alertId: string): Promise<boolean> {
    const result = await this.pool.query(
      `DELETE FROM engagement.saved_job_searches WHERE id = $1 AND user_id = $2`,
      [alertId, userId],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async markJobAlertNotified(alertId: string, when: Date): Promise<void> {
    await this.pool.query(
      `UPDATE engagement.saved_job_searches SET last_notified_at = $2, updated_at = now() WHERE id = $1`,
      [alertId, when],
    );
  }
}
