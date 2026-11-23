import {
  listNotifications,
  markNotificationRead,
  registerDeviceToken,
} from "../src/features/notifications/notifications-api";
import { fakeResponse } from "./fixtures";

const notification = {
  id: "notification-1",
  type: "INTERVIEW_REMINDER",
  title: "Interview coming up",
  body: "Java Developer starts soon",
  readAt: null,
  createdAt: "2026-02-01T10:00:00.000Z",
};

function mockFetch(response: Response): jest.Mock {
  const mock = jest.fn().mockResolvedValue(response);
  global.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("mobile notifications API", () => {
  test("lists notifications from the Node API", async () => {
    const fetchMock = mockFetch(fakeResponse([notification]));

    await expect(listNotifications("access-1")).resolves.toEqual([notification]);

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:4000/api/notifications");
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.headers).toMatchObject({ Authorization: "Bearer access-1" });
  });

  test("marks a notification as read", async () => {
    const fetchMock = mockFetch(fakeResponse({ ...notification, readAt: "2026-02-01T11:00:00Z" }));

    await markNotificationRead(notification.id, "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:4000/api/notifications/notification-1/read",
    );
    expect((fetchMock.mock.calls[0][1] as RequestInit).method).toBe("PATCH");
  });

  test("registers an Expo push token", async () => {
    const fetchMock = mockFetch(fakeResponse({ token: "ExpoPushToken[test]" }, 201));

    await registerDeviceToken("ExpoPushToken[test]", "ANDROID", "access-1");

    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:4000/api/notifications/device-tokens",
    );
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      token: "ExpoPushToken[test]",
      platform: "ANDROID",
    });
  });
});
