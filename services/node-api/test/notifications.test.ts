import request from "supertest";
import pino from "pino";
import type { InterviewRecord, JavaService } from "../src/services/java-service";
import { InMemoryNotificationRepository } from "../src/repositories/in-memory-notification-repository";
import type { DeliveryAdapter, DeliveryMessage } from "../src/services/delivery";
import { NotificationService } from "../src/services/notification-service";
import { ADMIN_ID, asUser, makeTestApp, testEnv, USER_ID } from "./support/app";
import { InMemoryProfileRepository, makeProfile } from "./support/in-memory-profile-repository";

class RecordingAdapter implements DeliveryAdapter {
  readonly name = "recording";
  readonly messages: DeliveryMessage[] = [];

  async send(message: DeliveryMessage): Promise<void> {
    this.messages.push(message);
  }
}

const APPLICATION_ID = "30000000-0000-4000-8000-000000000001";
const JOB_ID = "20000000-0000-4000-8000-000000000001";

const interview: InterviewRecord = {
  id: "40000000-0000-4000-8000-000000000001",
  applicationId: APPLICATION_ID,
  jobId: JOB_ID,
  jobTitle: "Java Developer",
  seekerId: USER_ID,
  scheduledAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  durationMinutes: 45,
  mode: "ONLINE",
  locationOrLink: "https://meet.example.com/interview",
  notes: "Technical round",
  status: "SCHEDULED",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function buildService() {
  const repository = new InMemoryNotificationRepository();
  const adapter = new RecordingAdapter();
  const service = new NotificationService({
    repository,
    profileRepository: new InMemoryProfileRepository([makeProfile(USER_ID)]),
    env: testEnv,
    logger: pino({ level: "silent" }),
    adapters: [adapter],
  });
  return { repository, adapter, service };
}

function javaServiceWithInterviews(): JavaService {
  return { getInterviews: jest.fn(async () => [interview]) } as unknown as JavaService;
}

describe("Phase 13 notifications", () => {
  it("registers a device token and records an activity event through REST", async () => {
    const { service } = buildService();
    const app = makeTestApp(undefined, undefined, undefined, undefined, service);
    const headers = await asUser(USER_ID);

    await request(app)
      .post("/api/notifications/device-tokens")
      .set(headers)
      .send({ token: "ExpoPushToken[test]", platform: "ANDROID" })
      .expect(201);

    await request(app)
      .post("/api/notifications/events")
      .set(headers)
      .send({ eventType: "JOB_VIEWED", metadata: { jobId: JOB_ID } })
      .expect(201);

    const analytics = await request(app)
      .get("/api/notifications/analytics")
      .set(await asUser(ADMIN_ID, ["ADMIN"]))
      .expect(200);

    expect(analytics.body.deviceTokens).toBe(1);
    expect(analytics.body.eventsByDay.at(-1)?.count).toBe(1);
  });

  it("publishes interview reminders with deduplication", async () => {
    const { adapter, service } = buildService();
    const javaService = javaServiceWithInterviews();
    const app = makeTestApp(undefined, undefined, javaService, undefined, service);
    const headers = await asUser(USER_ID);

    const first = await request(app)
      .post("/api/notifications/reminders/sync")
      .set(headers)
      .expect(200);
    const second = await request(app)
      .post("/api/notifications/reminders/sync")
      .set(headers)
      .expect(200);

    expect(first.body.created).toBe(1);
    expect(second.body.created).toBe(0);
    expect(adapter.messages).toHaveLength(1);
    expect(adapter.messages[0]?.title).toBe("Interview coming up");
  });

  it("lists, reads, and counts notifications", async () => {
    const { service } = buildService();
    await service.publish({
      userId: USER_ID,
      type: "SYSTEM",
      title: "Welcome",
      body: "Your workspace is ready",
    });
    const app = makeTestApp(undefined, undefined, undefined, undefined, service);
    const headers = await asUser(USER_ID);

    const listed = await request(app).get("/api/notifications").set(headers).expect(200);
    expect(listed.body).toHaveLength(1);
    const count = await request(app)
      .get("/api/notifications/unread-count")
      .set(headers)
      .expect(200);
    expect(count.body.count).toBe(1);

    await request(app)
      .patch(`/api/notifications/${listed.body[0].id}/read`)
      .set(headers)
      .expect(200);
    const unread = await request(app)
      .get("/api/notifications?unreadOnly=true")
      .set(headers)
      .expect(200);
    expect(unread.body).toHaveLength(0);
  });

  it("exposes notifications and engagement analytics through GraphQL", async () => {
    const { service } = buildService();
    await service.publish({
      userId: USER_ID,
      type: "NEW_JOB",
      title: "New job",
      body: "A matching role was posted",
    });
    const app = makeTestApp(undefined, undefined, undefined, undefined, service);

    const notifications = await request(app)
      .post("/graphql")
      .set(await asUser(USER_ID))
      .send({ query: "{ notifications { id title } notificationUnreadCount }" })
      .expect(200);
    expect(notifications.body.errors).toBeUndefined();
    expect(notifications.body.data.notifications[0].title).toBe("New job");
    expect(notifications.body.data.notificationUnreadCount).toBe(1);

    const analytics = await request(app)
      .post("/graphql")
      .set(await asUser(ADMIN_ID, ["ADMIN"]))
      .send({
        query:
          "{ engagementAnalytics { notificationsTotal unreadNotifications deviceTokens notificationsByType { key count } eventsByDay { key count } } }",
      })
      .expect(200);
    expect(analytics.body.errors).toBeUndefined();
    expect(analytics.body.data.engagementAnalytics.notificationsTotal).toBe(1);
  });

  it("notifies seekers when a recruiter updates an application status", async () => {
    const { adapter, service } = buildService();
    const javaService = {
      updateApplicationStatus: jest.fn(async () => ({
        id: APPLICATION_ID,
        jobId: JOB_ID,
        jobTitle: "Java Developer",
        seekerId: USER_ID,
        status: "INTERVIEW",
      })),
    } as unknown as JavaService;
    const app = makeTestApp(undefined, undefined, javaService, undefined, service);

    const response = await request(app)
      .post("/graphql")
      .set(await asUser(USER_ID, ["RECRUITER"]))
      .send({
        query: `mutation { updateApplicationStatus(id: "${APPLICATION_ID}", status: INTERVIEW) { id status } }`,
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(adapter.messages).toHaveLength(1);
    expect(adapter.messages[0]?.data).toMatchObject({ status: "INTERVIEW" });
  });
});
