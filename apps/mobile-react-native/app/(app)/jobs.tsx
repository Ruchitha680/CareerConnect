import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import type { Job } from "../../src/types/jobs";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  TextField,
  Title,
  useColors,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import { searchJobs } from "../../src/features/jobs/jobs-api";
import { errorMessage } from "../../src/lib/api";
import { formatSalary } from "../../src/lib/format";

interface AppliedFilters {
  query: string;
  location: string;
}

export default function JobsScreen() {
  const { accessToken } = useAuth();
  const colors = useColors();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [filters, setFilters] = useState<AppliedFilters>({ query: "", location: "" });
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const page = await searchJobs(
        {
          query: filters.query || undefined,
          location: filters.location || undefined,
          size: 20,
        },
        accessToken,
      );
      setJobs(page.content);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen>
      <Title>Find a job</Title>
      <Card>
        <TextField
          label="Keywords"
          value={query}
          onChangeText={setQuery}
          placeholder="Role or skill"
        />
        <TextField
          label="Location"
          value={location}
          onChangeText={setLocation}
          placeholder="City or remote"
        />
        <Button label="Search" onPress={() => setFilters({ query, location })} />
      </Card>

      {loading ? <LoadingState message="Finding jobs..." /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {!loading && !error && jobs.length === 0 ? (
        <EmptyState message="No jobs match those filters." />
      ) : null}

      {jobs.map((job) => (
        <Card key={job.id}>
          <Label>{job.companyName}</Label>
          <Title>{job.title}</Title>
          <Label>{job.location}</Label>
          <Badge>{formatSalary(job.salaryMin, job.salaryMax)}</Badge>
          <Label>{job.skills.slice(0, 5).join("  •  ")}</Label>
          <Button
            label="View details"
            variant="secondary"
            onPress={() => router.push(`/(app)/job-details?id=${encodeURIComponent(job.id)}`)}
          />
        </Card>
      ))}
      {jobs.length > 0 ? (
        <Label style={{ color: colors.muted }}>Showing {jobs.length} roles</Label>
      ) : null}
    </Screen>
  );
}
