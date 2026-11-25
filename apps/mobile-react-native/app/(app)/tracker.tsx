import { useCallback, useEffect, useState } from "react";
import type { Interview } from "../../src/types/jobs";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  SectionTitle,
  Title,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import {
  listApplications,
  listInterviews,
  updateInterviewStatus,
} from "../../src/features/tracker/tracker-api";
import { errorMessage } from "../../src/lib/api";
import { formatDate, titleCase } from "../../src/lib/format";
import { scheduleInterviewReminder } from "../../src/lib/notifications";
import type { Application } from "../../src/types/jobs";

export default function TrackerScreen() {
  const { accessToken, user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [apps, scheduled] = await Promise.all([
        listApplications(user.id, accessToken),
        listInterviews(user.id, accessToken),
      ]);
      setApplications(apps);
      setInterviews(scheduled);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancelInterview(id: string) {
    if (!accessToken) {
      return;
    }
    try {
      await updateInterviewStatus(id, "CANCELLED", accessToken);
      await load();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function remind(id: string) {
    const interview = interviews.find((item) => item.id === id);
    if (!interview) {
      return;
    }
    const notificationId = await scheduleInterviewReminder(
      `Interview: ${interview.jobTitle}`,
      interview.scheduledAt,
      `${formatDate(interview.scheduledAt)} - ${interview.locationOrLink}`,
    );
    if (!notificationId) {
      setError("That interview time has already passed.");
    }
  }

  return (
    <Screen>
      <Title>My tracker</Title>
      <Button label="Refresh" variant="secondary" onPress={() => void load()} />
      {loading ? <LoadingState message="Loading applications..." /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

      <SectionTitle>Applications</SectionTitle>
      {!loading && applications.length === 0 ? <EmptyState message="No applications yet." /> : null}
      {applications.map((application) => (
        <Card key={application.id}>
          <Label>{application.jobTitle}</Label>
          <Badge>{titleCase(application.status)}</Badge>
          <Label>Applied {formatDate(application.appliedAt)}</Label>
        </Card>
      ))}

      <SectionTitle>Interviews</SectionTitle>
      {!loading && interviews.length === 0 ? (
        <EmptyState message="No interviews scheduled." />
      ) : null}
      {interviews.map((interview) => (
        <Card key={interview.id}>
          <Label>{interview.jobTitle}</Label>
          <Badge>{titleCase(interview.status)}</Badge>
          <Label>{formatDate(interview.scheduledAt)}</Label>
          <Label>{interview.locationOrLink}</Label>
          <Button label="Remind me" variant="secondary" onPress={() => void remind(interview.id)} />
          {interview.status !== "CANCELLED" ? (
            <Button
              label="Cancel interview"
              variant="danger"
              onPress={() => void cancelInterview(interview.id)}
            />
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
