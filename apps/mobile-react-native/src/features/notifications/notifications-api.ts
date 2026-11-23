import { apiFetch } from "../../lib/api";

export interface MobileNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export type MobileDevicePlatform = "WEB" | "ANDROID" | "IOS";

export function listNotifications(accessToken: string): Promise<MobileNotification[]> {
  return apiFetch<MobileNotification[]>("/api/notifications", { accessToken });
}

export function markNotificationRead(id: string, accessToken: string): Promise<MobileNotification> {
  return apiFetch<MobileNotification>(`/api/notifications/${id}/read`, {
    method: "PATCH",
    accessToken,
  });
}

export function registerDeviceToken(
  token: string,
  platform: MobileDevicePlatform,
  accessToken: string,
): Promise<{ token: string }> {
  return apiFetch<{ token: string }>("/api/notifications/device-tokens", {
    method: "POST",
    accessToken,
    body: JSON.stringify({ token, platform }),
  });
}
