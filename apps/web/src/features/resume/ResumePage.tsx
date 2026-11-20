import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { MAX_RESUME_BYTES, type ResumeAnalysis } from "../../types/ai";
import { useAuth } from "../auth/AuthProvider";
import { analyseResume, listResumes } from "./resume-api";

export function ResumePage() {
  const { accessToken, user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [targetJobId, setTargetJobId] = useState("");
  const [targetDescription, setTargetDescription] = useState("");
  const [resumes, setResumes] = useState<ResumeAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const isSeeker = user?.role === "JOB_SEEKER";

  const load = useCallback(async () => {
    if (!accessToken || !isSeeker) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResumes(await listResumes(accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, isSeeker]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !file) {
      setFormError("Choose a PDF resume first.");
      return;
    }
    if (file.type && file.type !== "application/pdf") {
      setFormError("Only PDF files are accepted.");
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setFormError("The resume must be 10 MB or smaller.");
      return;
    }
    if (targetDescription.length > 5000) {
      setFormError("The target description must be 5,000 characters or fewer.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const analysis = await analyseResume(
        file,
        {
          targetJobId: targetJobId || undefined,
          targetDescription: targetDescription.trim() || undefined,
        },
        accessToken,
      );
      setResumes((current) => [analysis, ...current.filter((item) => item.id !== analysis.id)]);
      navigate(`/resume/${analysis.id}`);
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isSeeker) {
    return (
      <Alert tone="info" title="Job seekers only">
        <p>Sign in with a job seeker account to upload and analyse resumes.</p>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resume analysis</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Upload a text-based PDF. The offline analyser extracts skills, scores the resume against a
          simple rubric and suggests concrete improvements.
        </p>
      </div>

      <Card
        title="Analyse a resume"
        description="Files stay in the local AI service; no external AI provider is contacted."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="resumeFile"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              PDF resume
            </label>
            <input
              id="resumeFile"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white dark:text-slate-200"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Maximum 10 MB. Scanned image-only PDFs cannot be analysed.
            </p>
          </div>
          <Field
            id="targetJobId"
            label="Target job ID (optional)"
            value={targetJobId}
            onChange={setTargetJobId}
            placeholder="30000000-0000-4000-8000-000000000001"
          />
          <div className="space-y-1">
            <label
              htmlFor="targetDescription"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Target role description (optional)
            </label>
            <textarea
              id="targetDescription"
              value={targetDescription}
              onChange={(event) => setTargetDescription(event.target.value)}
              rows={4}
              maxLength={5000}
              placeholder="Java, Spring Boot, SQL, REST APIs"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
            />
          </div>
          {formError ? (
            <Alert tone="error" title="Resume not analysed">
              <p>{formError}</p>
            </Alert>
          ) : null}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Analysing…" : "Analyse resume"}
          </Button>
        </form>
      </Card>

      {loading ? <Spinner label="Loading resume history" /> : null}
      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

      <Card title="Previous analyses" description="Only your own analyses appear here.">
        {resumes.length === 0 ? (
          <EmptyState
            title="No analyses yet"
            description="Upload a PDF to see your first resume score and suggestions."
          />
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {resumes.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{item.fileName}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {item.score}/100 · {formatDateTime(item.createdAt)} · {item.provider}
                  </p>
                </div>
                <Link
                  to={`/resume/${item.id}`}
                  className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View analysis →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
