import { Redirect, Tabs } from "expo-router";
import { LoadingState } from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";

export default function AppLayout() {
  const { status } = useAuth();

  if (status === "loading") {
    return <LoadingState message="Loading your workspace..." />;
  }
  if (status !== "authenticated") {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2563eb",
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#111827",
      }}
    >
      <Tabs.Screen name="jobs" options={{ title: "Jobs" }} />
      <Tabs.Screen name="tracker" options={{ title: "Tracker" }} />
      <Tabs.Screen name="resume" options={{ title: "Resume" }} />
      <Tabs.Screen name="interviews" options={{ title: "Practice" }} />
      <Tabs.Screen name="notifications" options={{ title: "Alerts" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      <Tabs.Screen name="job-details" options={{ href: null, title: "Job details" }} />
      <Tabs.Screen name="company-profile" options={{ href: null, title: "Company" }} />
    </Tabs>
  );
}
