import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";

export const NOTIFICATIONS_QUERY = gql`
  query Notifications {
    notifications {
      id
      type
      title
      body
      readAt
      createdAt
    }
    notificationUnreadCount
  }
`;

export const ENGAGEMENT_ANALYTICS_QUERY = gql`
  query EngagementAnalytics {
    engagementAnalytics {
      notificationsTotal
      unreadNotifications
      deviceTokens
      notificationsByType {
        key
        count
      }
      eventsByDay {
        key
        count
      }
    }
  }
`;

export const MARK_NOTIFICATION_READ_MUTATION = gql`
  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id)
  }
`;

export const MARK_ALL_NOTIFICATIONS_READ_MUTATION = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`;

export const REGISTER_DEVICE_TOKEN_MUTATION = gql`
  mutation RegisterDeviceToken($token: String!, $platform: String!) {
    registerDeviceToken(token: $token, platform: $platform)
  }
`;

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export interface EngagementAnalytics {
  notificationsTotal: number;
  unreadNotifications: number;
  deviceTokens: number;
  notificationsByType: Array<{ key: string; count: number }>;
  eventsByDay: Array<{ key: string; count: number }>;
}

export function useNotificationsQuery() {
  return useQuery<{ notifications: NotificationItem[]; notificationUnreadCount: number }>(
    NOTIFICATIONS_QUERY,
  );
}

export function useEngagementAnalyticsQuery() {
  return useQuery<{ engagementAnalytics: EngagementAnalytics }>(ENGAGEMENT_ANALYTICS_QUERY);
}

export function useMarkNotificationReadMutation() {
  return useMutation(MARK_NOTIFICATION_READ_MUTATION, {
    refetchQueries: [{ query: NOTIFICATIONS_QUERY }],
  });
}

export function useMarkAllNotificationsReadMutation() {
  return useMutation(MARK_ALL_NOTIFICATIONS_READ_MUTATION, {
    refetchQueries: [{ query: NOTIFICATIONS_QUERY }],
  });
}
