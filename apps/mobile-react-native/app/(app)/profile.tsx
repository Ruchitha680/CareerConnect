import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { router } from "expo-router";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  SectionTitle,
  Title,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import { DASHBOARD_QUERY } from "../../src/features/graphql/dashboard";
import type { DashboardSummary } from "../../src/features/graphql/dashboard";
import { getProfile } from "../../src/features/profile/profile-api";
import type { Profile } from "../../src/types/profile";
import { errorMessage } from "../../src/lib/api";
import { titleCase } from "../../src/lib/format";

export default function ProfileScreen() {
  const { user, accessToken, logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dashboard = useQuery<DashboardSummary>(DASHBOARD_QUERY, { fetchPolicy: "network-only" });

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      return;
    }
    try {
      setProfile(await getProfile(user.id, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }, [accessToken, user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function signOut() {
    await logout();
    router.replace("/login");
  }

  if (!user) {
    return <LoadingState message="Loading profile..." />;
  }

  return (
    <Screen>
      <Title>{user.fullName}</Title>
      <Label>{user.email}</Label>
      <Badge>{titleCase(user.role)}</Badge>
      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {!profile ? <LoadingState message="Loading details..." /> : null}

      {profile ? (
        <Card>
          <SectionTitle>About</SectionTitle>
          <Label>{profile.headline ?? "No headline set"}</Label>
          <Label>{profile.summary ?? "No summary set"}</Label>
          <Label>{profile.location ?? "No location set"}</Label>
          <Label>{profile.yearsExperience} years of experience</Label>
          <SectionTitle>Skills</SectionTitle>
          <Label>{profile.skills.join("  •  ") || "No skills listed"}</Label>
        </Card>
      ) : null}

      <Card>
        <SectionTitle>Your activity</SectionTitle>
        {dashboard.loading ? <LoadingState message="Loading activity..." /> : null}
        {dashboard.error ? <ErrorState message={dashboard.error.message} /> : null}
        {dashboard.data ? (
          <>
            <Label>Saved jobs: {dashboard.data.dashboard.savedJobs.length}</Label>
            <Label>Applications: {dashboard.data.dashboard.applications.length}</Label>
            <Label>Interviews: {dashboard.data.dashboard.interviews.length}</Label>
            <Label>Recommended jobs: {dashboard.data.dashboard.recommendedJobs.length}</Label>
          </>
        ) : null}
      </Card>

      <Button label="Sign out" variant="danger" onPress={() => void signOut()} />
    </Screen>
  );
}
