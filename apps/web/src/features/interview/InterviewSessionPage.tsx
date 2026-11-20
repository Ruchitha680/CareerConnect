import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime, humanize } from "../../lib/format";
import type { InterviewSession } from "../../types/ai";
import { useAuth } from "../auth/AuthProvider";
import { getSession, submitAnswer } from "./interview-api";

export function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const isSeeker = user?.role === "JOB_SEEKER";

  const load = useCallback(async () => {
    if (!accessToken || !id || !isSeeker) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setSession(await getSession(id, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id, isSeeker]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSubmit(questionId: string) {
    if (!accessToken || !session) {
      return;
    }
    const answer = drafts[questionId]?.trim() ?? "";
    if (answer.length < 20) {
      setFormError("Write at least 20 characters before submitting.");
      return;
    }
    if (answer.length > 4000) {
      setFormError("Keep your answer under 4,000 characters.");
      return;
    }
    setFormError(null);
    setSavingId(questionId);
    try {
      setSession(await submitAnswer(session.id, { questionId, answer }, accessToken));
      setDrafts((current) => ({ ...current, [questionId]: "" }));
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setSavingId(null);
    }
  }

  if (!isSeeker) {
    return (
      <Alert tone="info" title="Job seekers only">
        <p>Sign in with a job seeker account to view practice sessions.</p>
      </Alert>
    );
  }

  if (loading) {
    return <Spinner label="Loading interview session" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  if (!session) {
    return (
      <EmptyState
        title="Session not found"
        description="This practice session may belong to another seeker or may have been removed."
      >
        <Link
          to="/interview-prep"
          className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Back to interview practice
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/interview-prep"
          className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Back to interview practice
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {humanize(session.category)} · {humanize(session.level)}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {session.status} · Created {formatDateTime(session.createdAt)}
          {session.averageScore === null ? "" : ` · Average score ${session.averageScore}/10`}
        </p>
      </div>

      {formError ? (
        <Alert tone="error" title="Answer not saved">
          <p>{formError}</p>
        </Alert>
      ) : null}

      <div className="space-y-4">
        {session.questions.map((question, index) => {
          const answer = session.answers.find((item) => item.questionId === question.id);
          return (
            <Card key={question.id} title={`Question ${index + 1}`}>
              <p className="font-medium text-slate-900 dark:text-white">{question.prompt}</p>
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-indigo-600 dark:text-indigo-400">
                  Show sample answer
                </summary>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{question.sampleAnswer}</p>
              </details>

              {answer ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950">
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                    Your answer · {answer.score}/10
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                    {answer.answer}
                  </p>
                  <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">
                    {answer.feedback}
                  </p>
                  {answer.missingKeywords.length > 0 ? (
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                      Add: {answer.missingKeywords.join(", ")}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-4 space-y-2">
                <label
                  htmlFor={`answer-${question.id}`}
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  {answer ? "Improve your answer" : "Your answer"}
                </label>
                <textarea
                  id={`answer-${question.id}`}
                  value={drafts[question.id] ?? ""}
                  onChange={(event) =>
                    setDrafts((current) => ({ ...current, [question.id]: event.target.value }))
                  }
                  rows={4}
                  maxLength={4000}
                  placeholder="Explain your answer with a concrete example."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900"
                />
                <Button
                  disabled={savingId === question.id}
                  onClick={() => void handleSubmit(question.id)}
                >
                  {savingId === question.id
                    ? "Saving…"
                    : answer
                      ? "Resubmit answer"
                      : "Submit answer"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
