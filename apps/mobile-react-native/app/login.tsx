import { useState } from "react";
import { Link, router } from "expo-router";
import { View } from "react-native";
import { Button, Card, ErrorState, Screen, TextField, Title } from "../src/components/ui";
import { useAuth } from "../src/features/auth/AuthProvider";
import { errorMessage } from "../src/lib/api";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      router.replace("/(app)/jobs");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Welcome back</Title>
      <Card>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Your password"
        />
        {error ? <ErrorState message={error} /> : null}
        <Button label="Sign in" onPress={() => void submit()} loading={busy} />
        <View>
          <Link href="/register">Need an account? Register</Link>
        </View>
      </Card>
    </Screen>
  );
}
