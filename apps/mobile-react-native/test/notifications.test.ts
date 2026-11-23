import * as Notifications from "expo-notifications";
import {
  onNotificationTap,
  registerForPushNotifications,
  scheduleInterviewReminder,
} from "../src/lib/notifications";

const notifications = jest.mocked(Notifications);

describe("notifications", () => {
  test("returns the Expo push token when permission is granted", async () => {
    await expect(registerForPushNotifications()).resolves.toBe("ExponentPushToken[test]");
  });

  test("schedules a reminder one hour before a future interview", async () => {
    const future = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();

    await expect(scheduleInterviewReminder("Interview", future, "Video call")).resolves.toBe(
      "notification-id",
    );

    const init = notifications.scheduleNotificationAsync.mock.calls[0]?.[0];
    expect(init?.content).toEqual({ title: "Interview", body: "Video call" });
    expect(init?.trigger).toMatchObject({ type: "date" });
  });

  test("rejects past and invalid interview dates", async () => {
    await expect(scheduleInterviewReminder("Interview", "not-a-date", "")).resolves.toBeNull();
    await expect(
      scheduleInterviewReminder("Interview", "2020-01-01T00:00:00.000Z", ""),
    ).resolves.toBeNull();
  });

  test("notification taps are routed through the listener", () => {
    const handler = jest.fn();
    const remove = jest.fn();
    notifications.addNotificationResponseReceivedListener.mockReturnValue({ remove });

    const unsubscribe = onNotificationTap(handler);
    const listener = notifications.addNotificationResponseReceivedListener.mock.calls[0]?.[0];
    listener?.({} as never);
    unsubscribe();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
