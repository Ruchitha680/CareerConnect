import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDate, formatSalaryRange, humanize } from "../../lib/format";
import type { Application, Job } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { applyToJob } from "../tracker/tracker-api";
import { getJob } from "./jobs-api";
import { useSavedJobs } from "./use-saved-jobs";

export function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const saved = useSavedJobs();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState<Application | null>(null);

  const load = useCallback(async () => {
    if (!accessToken || !id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setJob(await getJob(id, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !user || !job) {
      return;
    }
    if (!resumeUrl.trim()) {
      setFormError("Enter a resume URL before applying.");
      return;
    }
    setFormError(null);
    setApplying(true);
    try {
      setApplied(
        await applyToJob(
          {
            jobId: job.id,
            seekerId: user.id,
            resumeUrl: resumeUrl.trim(),
            coverLetter: coverLetter.trim(),
          },
          accessToken,
        ),
      );
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setApplying(false);
    }
  }

  if (loading || saved.loading) {
    return <Spinner label="Loading job details" />;
  }

  if (error || !job) {
    return (
      <ErrorState message={error ?? "This job is not available."} onRetry={() => void load()} />
    );
  }

  const isSeeker = user?.role === "JOB_SEEKER";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/jobs" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
            ← Back to jobs
          </Link>
          <h1 className="mt-2 text-2xl font-bold">{job.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {job.companyName} · {job.location || "Location flexible"} · {humanize(job.workMode)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/companies/${job.companyId}`}>
            <Button variant="ghost">View company</Button>
          </Link>
          <Button
            variant="secondary"
            onClick={() => void saved.toggleSave(job.id)}
            disabled={saved.loading}
          >
            {saved.savedIds.has(job.id) ? "Saved" : "Save job"}
          </Button>
        </div>
      </div>

      {saved.error ? <p className="text-sm text-red-600 dark:text-red-400">{saved.error}</p> : null}

      <Card title="About the role">
        <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
          {job.description}
        </p>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Salary</dt>
            <dd className="text-slate-600 dark:text-slate-300">{formatSalaryRange(job)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Employment</dt>
            <dd className="text-slate-600 dark:text-slate-300">
              {humanize(job.employmentType)} · {humanize(job.experienceLevel)}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Posted</dt>
            <dd className="text-slate-600 dark:text-slate-300">{formatDate(job.postedAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Closes</dt>
            <dd className="text-slate-600 dark:text-slate-300">{formatDate(job.closesAt)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-semibold text-slate-800 dark:text-slate-100">Skills</dt>
            <dd className="text-slate-600 dark:text-slate-300">
              {job.skills.length > 0 ? job.skills.join(", ") : "Not specified"}
            </dd>
          </div>
        </dl>
      </Card>

      {isSeeker ? (
        <Card
          title="Apply to this job"
          description="Your application is stored by the Java service."
        >
          {applied ? (
            <Alert tone="success" title="Application submitted">
              <p>
                Status: {applied.status}.{" "}
                <Link to="/tracker" className="underline">
                  Open tracker
                </Link>
              </p>
            </Alert>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              <Field
                id="resumeUrl"
                label="Resume URL"
                value={resumeUrl}
                onChange={setResumeUrl}
                placeholder="https://example.com/my-resume.pdf"
                required
              />
              <div className="space-y-1">
                <label
                  htmlFor="coverLetter"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Cover letter
                </label>
                <textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(event) => setCoverLetter(event.target.value)}
                  rows={5}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
                />
              </div>
              {formError ? (
                <Alert tone="error" title="Application not submitted">
                  <p>{formError}</p>
                </Alert>
              ) : null}
              <Button type="submit" disabled={applying}>
                {applying ? "Submitting…" : "Submit application"}
              </Button>
            </form>
          )}
        </Card>
      ) : (
        <Card title="Applications">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Switch to a job-seeker account to apply. Recruiters manage applicants from the tracker.
          </p>
        </Card>
      )}
    </div>
  );
}
