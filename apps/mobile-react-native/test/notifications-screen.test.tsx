import { fireEvent, render, waitFor } from "@testing-library/react-native";
import NotificationsScreen from "../app/(app)/notifications";
import { useAuth } from "../src/features/auth/AuthProvider";
import {
  listNotifications,
  markNotificationRead,
  registerDeviceToken,
} from "../src/features/notifications/notifications-api";
import { registerForPushNotifications } from "../src/lib/notifications";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/lib/notifications", () => ({ registerForPushNotifications: jest.fn() }));
jest.mock("../src/features/notifications/notifications-api", () => ({
  listNotifications: jest.fn(),
  markNotificationRead: jest.fn(),
  registerDeviceToken: jest.fn(),
}));

const notification = {
  id: "notification-1",
  type: "INTERVIEW_REMINDER",
  title: "Interview coming up",
  body: "Java Developer starts soon",
  readAt: null,
  createdAt: "2026-02-01T10:00:00.000Z",
};

const mockedUseAuth = jest.mocked(useAuth);
const mockedList = jest.mocked(listNotifications);
const mockedMarkRead = jest.mocked(markNotificationRead);
const mockedRegister = jest.mocked(registerDeviceToken);
const mockedPush = jest.mocked(registerForPushNotifications);

beforeEach(() => {
  mockedUseAuth.mockReturnValue({
    accessToken: "access-1",
  } as ReturnType<typeof useAuth>);
  mockedList.mockResolvedValue([notification]);
  mockedMarkRead.mockResolvedValue({ ...notification, readAt: "2026-02-01T11:00:00.000Z" });
  mockedRegister.mockResolvedValue({ token: "ExpoPushToken[test]" });
  mockedPush.mockResolvedValue("ExpoPushToken[test]");
});

describe("notifications screen", () => {
  test("lists notifications and marks one as read", async () => {
    const view = await render(<NotificationsScreen />);

    expect(await view.findByText("Interview coming up")).toBeTruthy();
    fireEvent.press(view.getByRole("button", { name: "Mark as read" }));

    await waitFor(() => {
      expect(mockedMarkRead).toHaveBeenCalledWith("notification-1", "access-1");
    });
    expect(await view.findByText("Read")).toBeTruthy();
  });

  test("registers the Expo token with the Node API", async () => {
    const view = await render(<NotificationsScreen />);

    fireEvent.press(view.getByRole("button", { name: "Enable notifications" }));

    await waitFor(() => {
      expect(mockedRegister).toHaveBeenCalledWith(
        "ExpoPushToken[test]",
        expect.any(String),
        "access-1",
      );
    });
  });

  test("shows an empty state when there are no notifications", async () => {
    mockedList.mockResolvedValue([]);
    const view = await render(<NotificationsScreen />);

    expect(await view.findByText("No notifications yet.")).toBeTruthy();
  });
});
