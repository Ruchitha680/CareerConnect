import { useCallback, useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";
import type { Job } from "../../src/types/jobs";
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
import { getJob, listSavedJobs, saveJob, unsaveJob } from "../../src/features/jobs/jobs-api";
import { applyToJob } from "../../src/features/tracker/tracker-api";
import { errorMessage } from "../../src/lib/api";
import { formatDate, formatSalary, titleCase } from "../../src/lib/format";

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [saved, setSaved] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken || !id || !user) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [details, savedJobs] = await Promise.all([
        getJob(id, accessToken),
        listSavedJobs(user.id, accessToken),
      ]);
      setJob(details);
      setSaved(savedJobs.some((item) => item.id === id));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id, user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleSave() {
    if (!accessToken || !user || !job) {
      return;
    }
    try {
      if (saved) {
        await unsaveJob(job.id, user.id, accessToken);
      } else {
        await saveJob(job.id, user.id, accessToken);
      }
      setSaved(!saved);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function apply() {
    if (!accessToken || !user || !job) {
      return;
    }
    setBusy(true);
    try {
      await applyToJob(
        {
          jobId: job.id,
          seekerId: user.id,
          resumeUrl: resumeUrl.trim(),
          coverLetter: coverLetter.trim(),
        },
        accessToken,
      );
      Alert.alert("Application sent", `You applied to ${job.title}.`);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading job..." />;
  }
  if (error || !job) {
    return <ErrorState message={error ?? "Job not found."} onRetry={() => void load()} />;
  }

  return (
    <Screen>
      <Label>{job.companyName}</Label>
      <Title>{job.title}</Title>
      <Button
        label="View company"
        variant="secondary"
        onPress={() =>
          router.push(`/(app)/company-profile?id=${encodeURIComponent(job.companyId)}`)
        }
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Badge>{formatSalary(job.salaryMin, job.salaryMax)}</Badge>
        <Badge>{titleCase(job.workMode)}</Badge>
        <Badge>{titleCase(job.employmentType)}</Badge>
      </View>
      <Label>{job.location}</Label>
      <Label>Posted {formatDate(job.postedAt)}</Label>
      <Button
        label={saved ? "Saved" : "Save job"}
        variant="secondary"
        onPress={() => void toggleSave()}
      />

      <Card>
        <SectionTitle>About the role</SectionTitle>
        <Label>{job.description}</Label>
        <SectionTitle>Skills</SectionTitle>
        <Label>{job.skills.join("  •  ") || "No skills listed"}</Label>
      </Card>

      <Card>
        <SectionTitle>Apply</SectionTitle>
        <TextField label="Resume URL" value={resumeUrl} onChangeText={setResumeUrl} />
        <TextField
          label="Cover letter"
          value={coverLetter}
          onChangeText={setCoverLetter}
          multiline
        />
        <Button label="Submit application" onPress={() => void apply()} loading={busy} />
      </Card>
    </Screen>
  );
}
