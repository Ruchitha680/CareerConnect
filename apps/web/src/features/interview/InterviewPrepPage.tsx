import type { FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime, humanize } from "../../lib/format";
import {
  AI_CATEGORIES,
  AI_LEVELS,
  type AiCategory,
  type AiLevel,
  type InterviewSession,
} from "../../types/ai";
import { useAuth } from "../auth/AuthProvider";
import { generateQuestions, listSessions } from "./interview-api";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900";

export function InterviewPrepPage() {
  const { accessToken, user } = useAuth();
  const navigate = useNavigate();
  const [category, setCategory] = useState<AiCategory>("JAVA");
  const [level, setLevel] = useState<AiLevel>("INTERMEDIATE");
  const [count, setCount] = useState("3");
  const [targetJobId, setTargetJobId] = useState("");
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const isSeeker = user?.role === "JOB_SEEKER";
  const questionCount = useMemo(() => Number(count), [count]);

  const load = useCallback(async () => {
    if (!accessToken || !isSeeker) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setSessions(await listSessions(accessToken));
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
    if (!accessToken) {
      return;
    }
    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
      setFormError("Choose between 1 and 10 questions.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const session = await generateQuestions(
        { category, level, count: questionCount, targetJobId: targetJobId || undefined },
        accessToken,
      );
      setSessions((current) => [session, ...current.filter((item) => item.id !== session.id)]);
      navigate(`/interview-prep/${session.id}`);
    } catch (cause) {
      setFormError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isSeeker) {
    return (
      <Alert tone="info" title="Job seekers only">
        <p>Sign in with a job seeker account to practise interview questions.</p>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Interview practice</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Generate focused questions, write answers and get simple feedback with a score.
        </p>
      </div>

      <Card
        title="Start a practice session"
        description="Questions are generated offline and stored privately."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="category"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value as AiCategory)}
              className={selectClass}
            >
              {AI_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label
              htmlFor="level"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Level
            </label>
            <select
              id="level"
              value={level}
              onChange={(event) => setLevel(event.target.value as AiLevel)}
              className={selectClass}
            >
              {AI_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
          </div>
          <Field
            id="questionCount"
            label="Number of questions"
            type="number"
            value={count}
            onChange={setCount}
          />
          <Field
            id="interviewTargetJobId"
            label="Target job ID (optional)"
            value={targetJobId}
            onChange={setTargetJobId}
            placeholder="30000000-0000-4000-8000-000000000001"
          />
          {formError ? (
            <div className="md:col-span-2">
              <Alert tone="error" title="Session not started">
                <p>{formError}</p>
              </Alert>
            </div>
          ) : null}
          <div className="md:col-span-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Generating…" : "Generate questions"}
            </Button>
          </div>
        </form>
      </Card>

      {loading ? <Spinner label="Loading practice sessions" /> : null}
      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}

      <Card
        title="Your sessions"
        description="Past practice sessions stay in your private history."
      >
        {sessions.length === 0 ? (
          <EmptyState
            title="No practice sessions yet"
            description="Generate a set of questions to start practising."
          />
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-semibold">
                    {humanize(session.category)} · {humanize(session.level)}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {session.status} · {session.answers.length}/{session.questions.length} answered
                    · {formatDateTime(session.createdAt)}
                  </p>
                </div>
                <Link
                  to={`/interview-prep/${session.id}`}
                  className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open session →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
