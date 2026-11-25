import { useEffect, useState } from "react";
import { Platform } from "react-native";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  SectionTitle,
  Title,
} from "../../src/components/ui";
import { errorMessage } from "../../src/lib/api";
import { registerForPushNotifications } from "../../src/lib/notifications";
import { useAuth } from "../../src/features/auth/AuthProvider";
import {
  listNotifications,
  markNotificationRead,
  registerDeviceToken,
  type MobileDevicePlatform,
  type MobileNotification,
} from "../../src/features/notifications/notifications-api";

function currentPlatform(): MobileDevicePlatform {
  if (Platform.OS === "ios") {
    return "IOS";
  }
  if (Platform.OS === "android") {
    return "ANDROID";
  }
  return "WEB";
}

export default function NotificationsScreen() {
  const { accessToken } = useAuth();
  const [notifications, setNotifications] = useState<MobileNotification[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    let active = true;
    setLoading(true);
    listNotifications(accessToken)
      .then((items) => {
        if (active) {
          setNotifications(items);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(errorMessage(cause));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  async function enable() {
    if (!accessToken) {
      setError("Sign in to enable notifications.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const deviceToken = await registerForPushNotifications();
      if (!deviceToken) {
        setError("Push permission was not granted.");
        return;
      }
      await registerDeviceToken(deviceToken, currentPlatform(), accessToken);
      setToken(deviceToken);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function markRead(id: string) {
    if (!accessToken) {
      return;
    }
    try {
      const updated = await markNotificationRead(id, accessToken);
      setNotifications((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  return (
    <Screen>
      <Title>Notifications</Title>
      <Card>
        <Label>
          Turn on alerts to get interview reminders and application updates on this device.
        </Label>
        <Button label="Enable notifications" onPress={() => void enable()} loading={busy} />
        {token ? <Label>Push token: {token}</Label> : null}
        {!token && !busy ? <Label>No device token yet.</Label> : null}
        {error ? <ErrorState message={error} /> : null}
      </Card>

      <SectionTitle>Recent updates</SectionTitle>
      {loading ? <LoadingState message="Loading notifications" /> : null}
      {!loading && notifications.length === 0 ? (
        <EmptyState message="No notifications yet." />
      ) : null}
      {notifications.map((notification) => (
        <Card key={notification.id}>
          <Label>{notification.type.replaceAll("_", " ")}</Label>
          <Label>{notification.title}</Label>
          <Label>{notification.body}</Label>
          {notification.readAt ? (
            <Label>Read</Label>
          ) : (
            <Button
              label="Mark as read"
              variant="secondary"
              onPress={() => void markRead(notification.id)}
            />
          )}
        </Card>
      ))}
    </Screen>
  );
}
