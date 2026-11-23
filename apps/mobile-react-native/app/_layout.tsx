import { useEffect, useMemo } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "../src/features/auth/AuthProvider";
import { createMobileApolloClient } from "../src/lib/graphql";
import { onNotificationTap } from "../src/lib/notifications";
import { colors } from "../src/components/ui";

function NotificationNavigation() {
  const router = useRouter();
  useEffect(() => onNotificationTap(() => router.push("/(app)/notifications")), [router]);
  return null;
}

function AppShell() {
  const { accessToken } = useAuth();
  const client = useMemo(() => createMobileApolloClient(accessToken), [accessToken]);

  return (
    <ApolloProvider client={client}>
      <NotificationNavigation />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Sign in" }} />
        <Stack.Screen name="register" options={{ title: "Create account" }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ApolloProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
