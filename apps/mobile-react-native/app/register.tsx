import { useState } from "react";
import { Link, router } from "expo-router";
import { Alert, View } from "react-native";
import type { Role } from "@careerconnect/shared-types";
import { Button, Card, ErrorState, Label, Screen, TextField, Title } from "../src/components/ui";
import { useAuth } from "../src/features/auth/AuthProvider";
import { errorMessage } from "../src/lib/api";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("JOB_SEEKER");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await register({ fullName: fullName.trim(), email: email.trim(), password, role });
      Alert.alert("Account created", "Verify your email, then sign in.", [
        { text: "OK", onPress: () => router.replace("/login") },
      ]);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Create account</Title>
      <Card>
        <TextField label="Full name" value={fullName} onChangeText={setFullName} />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Label>I am a</Label>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            label="Job seeker"
            variant={role === "JOB_SEEKER" ? "primary" : "secondary"}
            onPress={() => setRole("JOB_SEEKER")}
          />
          <Button
            label="Recruiter"
            variant={role === "RECRUITER" ? "primary" : "secondary"}
            onPress={() => setRole("RECRUITER")}
          />
        </View>
        {error ? <ErrorState message={error} /> : null}
        <Button label="Register" onPress={() => void submit()} loading={busy} />
        <Link href="/login">Already registered? Sign in</Link>
      </Card>
    </Screen>
  );
}
