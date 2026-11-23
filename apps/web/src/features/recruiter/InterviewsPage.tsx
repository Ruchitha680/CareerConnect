import { useState, type FormEvent } from "react";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../auth/AuthProvider";
import {
  useRecruiterInterviewsQuery,
  useScheduleRecruiterInterviewMutation,
  useUpdateRecruiterInterviewStatusMutation,
} from "../graphql/workspace";

const emptyForm = {
  applicationId: "",
  scheduledAt: "",
  durationMinutes: "45",
  mode: "ONLINE",
  locationOrLink: "",
  notes: "",
};

export function InterviewsPage() {
  const { user } = useAuth();
  const recruiterId = user?.id ?? "";
  const { data, loading, error, refetch } = useRecruiterInterviewsQuery({ recruiterId });
  const [schedule, { loading: scheduling, error: scheduleError }] =
    useScheduleRecruiterInterviewMutation();
  const [setStatus, { error: statusError }] = useUpdateRecruiterInterviewStatusMutation();
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  if (!user) {
    return <ErrorState message="Sign in as a recruiter to manage interviews." />;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    try {
      await schedule({
        variables: {
          input: {
            applicationId: form.applicationId,
            scheduledAt: new Date(form.scheduledAt).toISOString(),
            durationMinutes: Number(form.durationMinutes),
            mode: form.mode,
            locationOrLink: form.locationOrLink,
            notes: form.notes,
          },
        },
      });
      setForm(emptyForm);
      setMessage("Interview scheduled.");
      await refetch();
    } catch {
      setMessage("");
    }
  }

  async function changeStatus(id: string, status: string) {
    await setStatus({ variables: { id, status } });
    await refetch();
  }

  const interviews = data?.recruiterInterviews ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Interviews</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Schedule a round for an applicant and keep its status current.
        </p>
      </div>

      {loading ? <Spinner label="Loading interviews" /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {scheduleError ? <ErrorState message={scheduleError.message} /> : null}
      {statusError ? <ErrorState message={statusError.message} /> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      <Card title="Schedule interview" description="Uses the owner-checked recruiter endpoint">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => void submit(event)}>
          <Field
            id="applicationId"
            label="Application ID"
            value={form.applicationId}
            onChange={(applicationId) => setForm({ ...form, applicationId })}
            required
          />
          <Field
            id="scheduledAt"
            label="Date and time"
            type="datetime-local"
            value={form.scheduledAt}
            onChange={(scheduledAt) => setForm({ ...form, scheduledAt })}
            required
          />
          <Field
            id="durationMinutes"
            label="Duration in minutes"
            type="number"
            value={form.durationMinutes}
            onChange={(durationMinutes) => setForm({ ...form, durationMinutes })}
          />
          <div className="space-y-1">
            <label htmlFor="mode" className="block text-sm font-medium">
              Mode
            </label>
            <select
              id="mode"
              value={form.mode}
              onChange={(event) => setForm({ ...form, mode: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="ONLINE">ONLINE</option>
              <option value="PHONE">PHONE</option>
              <option value="ONSITE">ONSITE</option>
            </select>
          </div>
          <Field
            id="locationOrLink"
            label="Link or location"
            value={form.locationOrLink}
            onChange={(locationOrLink) => setForm({ ...form, locationOrLink })}
            required
          />
          <div className="space-y-1">
            <label htmlFor="notes" className="block text-sm font-medium">
              Notes
            </label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={scheduling}>
              {scheduling ? "Scheduling…" : "Schedule interview"}
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Scheduled interviews" description="Recruiter-owned interview records">
        {interviews.length === 0 ? (
          <EmptyState title="No interviews" description="Schedule one with the form above." />
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {interviews.map((interview) => (
              <li
                key={interview.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{interview.jobTitle}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {new Date(interview.scheduledAt).toLocaleString()} · {interview.mode} ·{" "}
                    {interview.durationMinutes} min · applicant {interview.seekerId}
                  </p>
                </div>
                <select
                  aria-label={`Status for ${interview.jobTitle}`}
                  value={interview.status}
                  onChange={(event) => void changeStatus(interview.id, event.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
