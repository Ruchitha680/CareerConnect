import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  const permission = await Notifications.getPermissionsAsync();
  const granted =
    permission.status === "granted" ||
    (await Notifications.requestPermissionsAsync()).status === "granted";
  if (!granted) {
    return null;
  }
  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export async function scheduleInterviewReminder(
  title: string,
  scheduledAt: string,
  body: string,
): Promise<string | null> {
  const date = new Date(scheduledAt);
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
    return null;
  }
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(date.getTime() - 60 * 60 * 1000),
    },
  });
}

export function onNotificationTap(handler: () => void): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener(() => handler());
  return () => subscription.remove();
}
