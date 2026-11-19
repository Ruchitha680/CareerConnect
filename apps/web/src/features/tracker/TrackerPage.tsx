import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  INTERVIEW_MODES,
  type InterviewMode,
  type InterviewStatus,
} from "@careerconnect/shared-types";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime, humanize } from "../../lib/format";
import type { Application, Interview } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import {
  listApplications,
  listInterviews,
  scheduleInterview,
  updateInterviewStatus,
} from "./tracker-api";

interface InterviewDraft {
  applicationId: string;
  scheduledAt: string;
  durationMinutes: string;
  mode: InterviewMode;
  locationOrLink: string;
  notes: string;
}

const initialDraft: InterviewDraft = {
  applicationId: "",
  scheduledAt: "",
  durationMinutes: "45",
  mode: "ONLINE",
  locationOrLink: "",
  notes: "",
};

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900";

export function TrackerPage() {
  const { accessToken, user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<InterviewDraft>(initialDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [scheduling, setScheduling] = useState(false);

  const canManageInterviews = user?.role !== "JOB_SEEKER";

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [applicationList, interviewList] = await Promise.all([
        listApplications(user.id, accessToken),
        listInterviews(user.id, accessToken),
      ]);
      setApplications(applicationList);
      setInterviews(interviewList);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, user]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateDraft<K extends keyof InterviewDraft>(key: K, value: InterviewDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function handleSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) {
      return;
    }
    if (!draft.applicationId) {
      setFormError("Select an application first.");
      return;
    }
    if (!draft.scheduledAt) {
      setFormError("Choose an interview date and time.");
      return;
    }
    setFormError(null);
    setScheduling(true);
    try {
      await scheduleInterview(
        {
          applicationId: draft.applicationId,
          scheduledAt: new Date(draft.scheduledAt).toISOString(),
          durationMinutes: Number(draft.durationMinutes),
          mode: draft.mode,
          locationOrLink: draft.locationOrLink.trim(),
          notes: draft.notes.trim(),
        },
        accessToken,
      );
      setDraft(initialDraft);
      await load();
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setScheduling(false);
    }
  }

  async function handleInterviewStatus(id: string, status: InterviewStatus) {
    if (!accessToken) {
      return;
    }
    try {
      await updateInterviewStatus(id, status, accessToken);
      await load();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  if (loading) {
    return <Spinner label="Loading tracker" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Application tracker</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Applications, interview dates and notes are loaded from the Java job service.
        </p>
      </div>

      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Apply to a job and it will appear here with its current status."
        >
          <Link
            to="/jobs"
            className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Search jobs
          </Link>
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {applications.map((application) => (
            <Card key={application.id} title={application.jobTitle}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {humanize(application.status)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Applied {formatDateTime(application.appliedAt)}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Updated {formatDateTime(application.updatedAt)}
              </p>
              <Link
                to={`/tracker/${application.id}`}
                className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View status and notes →
              </Link>
            </Card>
          ))}
        </div>
      )}

      <Card
        title="Interviews"
        description={
          canManageInterviews
            ? "Schedule interviews and update their status as they progress."
            : "You can see scheduled interviews; recruiters manage scheduling and status."
        }
      >
        {interviews.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No interviews scheduled yet.</p>
        ) : (
          <div className="space-y-3">
            {interviews.map((interview) => (
              <div
                key={interview.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {interview.jobTitle}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {formatDateTime(interview.scheduledAt)} · {interview.durationMinutes} min ·{" "}
                      {humanize(interview.mode)}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {interview.locationOrLink || "Location to be confirmed"}
                    </p>
                    {interview.notes ? (
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {interview.notes}
                      </p>
                    ) : null}
                  </div>
                  {canManageInterviews ? (
                    <select
                      aria-label={`Interview status for ${interview.jobTitle}`}
                      value={interview.status}
                      onChange={(event) =>
                        void handleInterviewStatus(
                          interview.id,
                          event.target.value as InterviewStatus,
                        )
                      }
                      className={selectClass}
                    >
                      {["SCHEDULED", "COMPLETED", "CANCELLED"].map((status) => (
                        <option key={status} value={status}>
                          {humanize(status)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {humanize(interview.status)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {canManageInterviews && applications.length > 0 ? (
        <Card title="Schedule an interview">
          <form onSubmit={handleSchedule} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="applicationId"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Application
              </label>
              <select
                id="applicationId"
                value={draft.applicationId}
                onChange={(event) => updateDraft("applicationId", event.target.value)}
                className={selectClass}
              >
                <option value="">Select an application</option>
                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    {application.jobTitle}
                  </option>
                ))}
              </select>
            </div>
            <Field
              id="scheduledAt"
              label="Date and time"
              type="datetime-local"
              value={draft.scheduledAt}
              onChange={(value) => updateDraft("scheduledAt", value)}
            />
            <Field
              id="durationMinutes"
              label="Duration (minutes)"
              type="number"
              value={draft.durationMinutes}
              onChange={(value) => updateDraft("durationMinutes", value)}
            />
            <div className="space-y-1">
              <label
                htmlFor="mode"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Mode
              </label>
              <select
                id="mode"
                value={draft.mode}
                onChange={(event) => updateDraft("mode", event.target.value as InterviewMode)}
                className={selectClass}
              >
                {INTERVIEW_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {humanize(mode)}
                  </option>
                ))}
              </select>
            </div>
            <Field
              id="locationOrLink"
              label="Location or link"
              value={draft.locationOrLink}
              onChange={(value) => updateDraft("locationOrLink", value)}
              placeholder="https://meet.example.com/interview"
            />
            <Field
              id="interviewNotes"
              label="Notes"
              value={draft.notes}
              onChange={(value) => updateDraft("notes", value)}
              placeholder="Panel and agenda"
            />
            {formError ? (
              <div className="md:col-span-2">
                <Alert tone="error" title="Interview not scheduled">
                  <p>{formError}</p>
                </Alert>
              </div>
            ) : null}
            <div className="md:col-span-2">
              <Button type="submit" disabled={scheduling}>
                {scheduling ? "Scheduling…" : "Schedule interview"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
