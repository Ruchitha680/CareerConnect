# Phase 13 - Notifications and analytics

Phase 13 turns engagement data into a complete loop: an event happens in the job domain, the Node
API creates an in-app notification, optional email/push adapters deliver it, and admins see the
result on charts.

## What was built

- Notification model, repository interface and two adapters:
  - `InMemoryNotificationRepository` for local/test use.
  - `PgNotificationRepository` for `engagement.notifications`, `engagement.device_tokens` and
    `engagement.activity_events`.
- `NotificationService` with deduplication keys, read/unread operations, device-token registration,
  activity events and engagement analytics.
- Delivery adapters:
  - `EmailDeliveryAdapter` using Nodemailer (Mailpit locally).
  - `ExpoPushDeliveryAdapter` using the Expo Push API, which forwards to FCM/APNs.
  - Both are optional through `SMTP_ENABLED` and `PUSH_ENABLED`; delivery failures are logged and
    never break the originating request.
- Interview reminder job helper that finds `SCHEDULED` interviews in the next hour; the Expo client
  can also schedule a local one-hour reminder.
- REST endpoints under `/api/notifications` and GraphQL queries/mutations for the same operations.
- Status and interview mutations in the GraphQL BFF publish notifications as a best-effort step.
- Web notification inbox at `/notifications` plus Recharts bar charts on the admin analytics page.
- Expo notification screen: loads the inbox, registers the Expo push token and marks items read.

## Why this design

Notifications are platform engagement data, not job-domain data, so they belong in the Node API and
in the existing `engagement` PostgreSQL schema. The Java service remains the source of truth for
applications and interviews; it does not need to know how messages are delivered.

Delivery is behind an adapter boundary because email, FCM and in-app storage fail independently.
Deduplication keys stop repeated status updates or reminder syncs from spamming the same user.
Using Expo's push endpoint keeps the mobile demo credential-free while still reaching Android via
FCM and iOS via APNs.

## How it works

```text
Java status mutation / interview schedule
        -> Node GraphQL resolver
        -> NotificationService.publish (in-app record + dedupe)
        -> EmailDeliveryAdapter / ExpoPushDeliveryAdapter (optional)
        -> engagement.postgres tables
        -> web inbox + Expo inbox + admin charts
```

`InMemoryNotificationRepository` is the default inside `createApp`, which keeps tests and local
UI work offline. `server.ts` injects `PgNotificationRepository` for a real database.

## REST endpoints

| Method | Path                                      | Purpose                                    |
| ------ | ----------------------------------------- | ------------------------------------------ |
| GET    | `/api/notifications`                      | List notifications (`limit`, `unreadOnly`) |
| GET    | `/api/notifications/unread-count`         | Count unread notifications                 |
| PATCH  | `/api/notifications/:id/read`             | Mark one notification read                 |
| PATCH  | `/api/notifications/read-all`             | Mark all notifications read                |
| POST   | `/api/notifications/device-tokens`        | Register Expo push token for this device   |
| DELETE | `/api/notifications/device-tokens/:token` | Remove a device token                      |
| POST   | `/api/notifications/events`               | Record an activity event                   |
| POST   | `/api/notifications/reminders/sync`       | Create due interview reminders             |
| GET    | `/api/notifications/analytics`            | Engagement analytics (admin only)          |

GraphQL adds `notifications`, `notificationUnreadCount`, `engagementAnalytics`,
`markNotificationRead`, `markAllNotificationsRead`, `registerDeviceToken` and `recordActivityEvent`.

## Verification

```bash
npm run node:typecheck && npm run node:test
npm run web:typecheck && npm run web:test
npm run mobile:typecheck && npm run mobile:test
npm run check
```

Expected counts after this phase: Node 58 tests, web 56 tests, Expo 41 tests.

## Interview Q&A

**Why not put notifications in the Java service?** Java owns jobs and applications; notifications
are cross-cutting engagement data with different delivery concerns and storage. Keeping them in
Node avoids coupling the job domain to SMTP/FCM.

**Why a dedupe key?** Status updates can be retried and reminder syncs can run repeatedly. A stable
key such as `interview-reminder:<id>:<scheduledAt>` makes notification creation idempotent.

**Why optional adapters?** CI and local development have no mail server or push credentials. In-app
notifications still work, and delivery can be enabled with environment flags.

**Why charts in the admin page?** Recruiter/admin analytics in Phase 10 were plain numbers. Phase 13
reuses the same admin route and adds visual trends for application stages, notification types and
weekly activity.
