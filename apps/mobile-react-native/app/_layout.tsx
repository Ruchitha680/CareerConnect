import { useEffect, useMemo } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import { AuthProvider, useAuth } from "../src/features/auth/AuthProvider";
import { createMobileApolloClient } from "../src/lib/graphql";
import { onNotificationTap } from "../src/lib/notifications";
import { useColors } from "../src/components/ui";
import { FONT_FAMILY, frauncesFont } from "../src/theme/typography";

function NotificationNavigation() {
  const router = useRouter();
  useEffect(() => onNotificationTap(() => router.push("/(app)/notifications")), [router]);
  return null;
}

function AppShell() {
  const { accessToken } = useAuth();
  const colors = useColors();
  const scheme = useColorScheme();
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
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
    </ApolloProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ [FONT_FAMILY]: frauncesFont });
  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
