import { useState } from "react";
import { Button, Card, ErrorState, Label, Screen, Title } from "../../src/components/ui";
import { errorMessage } from "../../src/lib/api";
import { registerForPushNotifications } from "../../src/lib/notifications";

export default function NotificationsScreen() {
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function enable() {
    setBusy(true);
    setError(null);
    try {
      setToken(await registerForPushNotifications());
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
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
    </Screen>
  );
}
