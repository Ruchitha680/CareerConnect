import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import type { ResumeAnalysis } from "../../types/ai";
import { useAuth } from "../auth/AuthProvider";
import { downloadResumeFile, getResume } from "./resume-api";

export function ResumeAnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const isSeeker = user?.role === "JOB_SEEKER";

  const load = useCallback(async () => {
    if (!accessToken || !id || !isSeeker) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setAnalysis(await getResume(id, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id, isSeeker]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDownload() {
    if (!accessToken || !id || !analysis) {
      return;
    }
    setDownloadError(null);
    try {
      const blob = await downloadResumeFile(id, accessToken);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = analysis.fileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setDownloadError(errorMessage(cause));
    }
  }

  if (!isSeeker) {
    return (
      <Alert tone="info" title="Job seekers only">
        <p>Sign in with a job seeker account to view resume analyses.</p>
      </Alert>
    );
  }

  if (loading) {
    return <Spinner label="Loading resume analysis" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  if (!analysis) {
    return (
      <EmptyState
        title="Analysis not found"
        description="This analysis may belong to another seeker or may have been removed."
      >
        <Link
          to="/resume"
          className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Back to resume analysis
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/resume" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
          ← Back to resume analysis
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{analysis.fileName}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Analysed {formatDateTime(analysis.createdAt)} with the {analysis.provider} provider.
          {analysis.targetJobId ? ` Target job: ${analysis.targetJobId}.` : ""}
        </p>
      </div>

      {downloadError ? <ErrorState message={downloadError} /> : null}
      <Button variant="secondary" onClick={() => void handleDownload()}>
        Download PDF
      </Button>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Overall score" description="Weighted rubric score out of 100">
          <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
            {analysis.score}
          </p>
        </Card>
        <Card title="Experience summary">
          <p className="text-sm text-slate-700 dark:text-slate-200">{analysis.experienceSummary}</p>
        </Card>
        <Card title="Source">
          <p className="break-all text-sm text-slate-600 dark:text-slate-300">
            {analysis.objectKey}
          </p>
        </Card>
      </div>

      <Card title="Score breakdown" description="Each section explains part of the final score.">
        <ul className="space-y-3">
          {analysis.scoreBreakdown.map((part) => (
            <li
              key={part.section}
              className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{part.section}</p>
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {part.score}/{part.maximum}
                </p>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{part.reason}</p>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Found skills" description="Detected with a deterministic skill taxonomy.">
          {analysis.extractedSkills.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">No known skills detected.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {analysis.extractedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </Card>
        <Card title="Missing target skills" description="Compare these with the job description.">
          {analysis.missingSkills.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No target skills were missing.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {analysis.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Suggestions" description="Small changes with the clearest impact.">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-200">
          {analysis.suggestions.map((suggestion) => (
            <li key={suggestion}>{suggestion}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
