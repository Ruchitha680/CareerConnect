import { MockedProvider } from "@apollo/client/testing/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotificationsPage } from "../src/features/notifications/NotificationsPage";
import {
  MARK_NOTIFICATION_READ_MUTATION,
  NOTIFICATIONS_QUERY,
} from "../src/features/graphql/notifications";

const notification = {
  __typename: "Notification",
  id: "notification-1",
  type: "INTERVIEW_REMINDER",
  title: "Interview coming up",
  body: "Java Developer starts soon",
  readAt: null,
  createdAt: "2026-02-01T10:00:00.000Z",
};

test("notification inbox lists messages and marks one as read", async () => {
  const user = userEvent.setup();
  const mocks = [
    {
      request: { query: NOTIFICATIONS_QUERY },
      result: {
        data: {
          notifications: [notification],
          notificationUnreadCount: 1,
        },
      },
    },
    {
      request: {
        query: MARK_NOTIFICATION_READ_MUTATION,
        variables: { id: notification.id },
      },
      result: { data: { markNotificationRead: true } },
    },
    {
      request: { query: NOTIFICATIONS_QUERY },
      result: {
        data: {
          notifications: [{ ...notification, readAt: "2026-02-01T11:00:00.000Z" }],
          notificationUnreadCount: 0,
        },
      },
    },
  ];

  render(
    <MockedProvider mocks={mocks}>
      <NotificationsPage />
    </MockedProvider>,
  );

  expect(await screen.findByText("Interview coming up")).toBeInTheDocument();
  expect(screen.getByText("Java Developer starts soon")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Mark as read" }));
  expect(await screen.findByText("Read")).toBeInTheDocument();
});

test("notification inbox shows an empty state", async () => {
  render(
    <MockedProvider
      mocks={[
        {
          request: { query: NOTIFICATIONS_QUERY },
          result: { data: { notifications: [], notificationUnreadCount: 0 } },
        },
      ]}
    >
      <NotificationsPage />
    </MockedProvider>,
  );

  expect(await screen.findByText("No notifications yet")).toBeInTheDocument();
});
