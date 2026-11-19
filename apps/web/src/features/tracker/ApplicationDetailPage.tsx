import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@careerconnect/shared-types";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime, humanize } from "../../lib/format";
import type { Application, ApplicationNote } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { addNote, listApplications, listNotes, updateApplicationStatus } from "./tracker-api";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900";

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const [application, setApplication] = useState<Application | null>(null);
  const [notes, setNotes] = useState<ApplicationNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken || !user || !id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [applications, noteList] = await Promise.all([
        listApplications(user.id, accessToken),
        listNotes(id, accessToken),
      ]);
      setApplication(applications.find((item) => item.id === id) ?? null);
      setNotes(noteList);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, user, id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleStatusChange(status: ApplicationStatus) {
    if (!accessToken || !application) {
      return;
    }
    try {
      setApplication(await updateApplicationStatus(application.id, status, accessToken));
      await load();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !user || !id) {
      return;
    }
    if (!note.trim()) {
      setFormError("Write a note before saving it.");
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await addNote(
        id,
        { authorId: user.id, authorRole: user.role, note: note.trim() },
        accessToken,
      );
      setNote("");
      await load();
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Spinner label="Loading application" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  if (!application) {
    return (
      <EmptyState
        title="Application not found"
        description="This application is not in your tracker. It may belong to another seeker."
      >
        <Link
          to="/tracker"
          className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Back to tracker
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/tracker"
          className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Back to tracker
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{application.jobTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Applied {formatDateTime(application.appliedAt)} · Updated{" "}
          {formatDateTime(application.updatedAt)}
        </p>
      </div>

      <Card title="Status">
        <select
          aria-label="Application status"
          value={application.status}
          onChange={(event) => void handleStatusChange(event.target.value as ApplicationStatus)}
          className={selectClass}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {humanize(status)}
            </option>
          ))}
        </select>
      </Card>

      <Card title="Application details">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Resume</dt>
            <dd className="break-all text-slate-600 dark:text-slate-300">
              {application.resumeUrl || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Cover letter</dt>
            <dd className="whitespace-pre-wrap text-slate-600 dark:text-slate-300">
              {application.coverLetter || "Not provided"}
            </dd>
          </div>
        </dl>
      </Card>

      <Card
        title="Notes"
        description="Notes are stored against the application in the Java service."
      >
        {notes.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">No notes yet.</p>
        ) : (
          <ul className="space-y-3">
            {notes.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {humanize(item.authorRole)} · {formatDateTime(item.createdAt)}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{item.note}</p>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={handleAddNote} className="mt-4 space-y-3">
          <div className="space-y-1">
            <label
              htmlFor="note"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Add a note
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
            />
          </div>
          {formError ? (
            <Alert tone="error" title="Note not saved">
              <p>{formError}</p>
            </Alert>
          ) : null}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save note"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
