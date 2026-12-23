import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { router } from "expo-router";
import { Alert, View } from "react-native";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  SectionTitle,
  TextField,
  Title,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import { DASHBOARD_QUERY } from "../../src/features/graphql/dashboard";
import type { DashboardSummary } from "../../src/features/graphql/dashboard";
import { getProfile, updateProfile } from "../../src/features/profile/profile-api";
import type { Profile, ProfilePatch } from "../../src/types/profile";
import { errorMessage } from "../../src/lib/api";
import { titleCase } from "../../src/lib/format";

interface Draft {
  headline: string;
  summary: string;
  location: string;
  yearsExperience: string;
  skills: string;
}

function toDraft(profile: Profile): Draft {
  return {
    headline: profile.headline ?? "",
    summary: profile.summary ?? "",
    location: profile.location ?? "",
    yearsExperience: String(profile.yearsExperience ?? 0),
    skills: profile.skills.join(", "),
  };
}

function toPatch(profile: Profile, draft: Draft): ProfilePatch {
  const years = Number(draft.yearsExperience);
  if (!Number.isFinite(years) || years < 0) {
    throw new Error("Years of experience must be 0 or more.");
  }
  return {
    headline: draft.headline.trim() || null,
    summary: draft.summary.trim() || null,
    location: draft.location.trim() || null,
    yearsExperience: years,
    desiredSalaryMin: profile.desiredSalaryMin,
    desiredSalaryMax: profile.desiredSalaryMax,
    skills: draft.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    links: profile.links,
  };
}

export default function ProfileScreen() {
  const { user, accessToken, logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dashboard = useQuery<DashboardSummary>(DASHBOARD_QUERY, { fetchPolicy: "network-only" });

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      return;
    }
    try {
      const result = await getProfile(user.id, accessToken);
      setProfile(result);
      setDraft(toDraft(result));
      setError(null);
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

  async function save() {
    if (!accessToken || !user || !profile || !draft) return;
    setSaving(true);
    try {
      const next = await updateProfile(user.id, toPatch(profile, draft), accessToken);
      setProfile(next);
      setDraft(toDraft(next));
      setEditing(false);
      Alert.alert("Profile saved", "Your changes are up to date.");
    } catch (cause) {
      Alert.alert("Could not save profile", errorMessage(cause));
    } finally {
      setSaving(false);
    }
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
      {!profile || !draft ? <LoadingState message="Loading details..." /> : null}

      {profile && draft ? (
        <Card>
          <SectionTitle>About</SectionTitle>
          {editing ? (
            <View style={{ gap: 8 }}>
              <TextField
                label="Headline"
                value={draft.headline}
                onChangeText={(value) => setDraft({ ...draft, headline: value })}
              />
              <TextField
                label="Summary"
                value={draft.summary}
                onChangeText={(value) => setDraft({ ...draft, summary: value })}
                multiline
              />
              <TextField
                label="Location"
                value={draft.location}
                onChangeText={(value) => setDraft({ ...draft, location: value })}
              />
              <TextField
                label="Years of experience"
                value={draft.yearsExperience}
                onChangeText={(value) => setDraft({ ...draft, yearsExperience: value })}
                keyboardType="numeric"
              />
              <TextField
                label="Skills (comma separated)"
                value={draft.skills}
                onChangeText={(value) => setDraft({ ...draft, skills: value })}
              />
              <Button label={saving ? "Saving…" : "Save profile"} onPress={() => void save()} loading={saving} />
              <Button
                label="Cancel"
                variant="secondary"
                onPress={() => {
                  setDraft(toDraft(profile));
                  setEditing(false);
                }}
              />
            </View>
          ) : (
            <>
              <Label>{profile.headline ?? "No headline set"}</Label>
              <Label>{profile.summary ?? "No summary set"}</Label>
              <Label>{profile.location ?? "No location set"}</Label>
              <Label>{profile.yearsExperience} years of experience</Label>
              <SectionTitle>Skills</SectionTitle>
              <Label>{profile.skills.join("  •  ") || "No skills listed"}</Label>
              <Button label="Edit profile" variant="secondary" onPress={() => setEditing(true)} />
            </>
          )}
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
