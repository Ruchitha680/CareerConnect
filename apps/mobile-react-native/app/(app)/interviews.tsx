import { useCallback, useEffect, useState } from "react";
import type { AiCategory, AiLevel, InterviewSession } from "../../src/types/ai";
import { AI_CATEGORIES, AI_LEVELS } from "../../src/types/ai";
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
  TextField,
  Title,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import {
  generateQuestions,
  getSession,
  listSessions,
  submitAnswer,
} from "../../src/features/interview/interview-api";
import { errorMessage } from "../../src/lib/api";
import { formatDate } from "../../src/lib/format";

export default function InterviewsScreen() {
  const { accessToken } = useAuth();
  const [category, setCategory] = useState<AiCategory>("JAVA");
  const [level, setLevel] = useState<AiLevel>("INTERMEDIATE");
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [active, setActive] = useState<InterviewSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) {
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
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  async function start() {
    if (!accessToken) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await generateQuestions({ category, level, count: 5 }, accessToken);
      setActive(session);
      setAnswers({});
      await load();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function open(id: string) {
    if (!accessToken) {
      return;
    }
    try {
      setActive(await getSession(id, accessToken));
      setAnswers({});
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function answer(questionId: string) {
    if (!accessToken || !active) {
      return;
    }
    setBusy(true);
    try {
      setActive(
        await submitAnswer(
          active.id,
          { questionId, answer: answers[questionId] ?? "" },
          accessToken,
        ),
      );
      setAnswers((current) => ({ ...current, [questionId]: "" }));
      await load();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Interview practice</Title>
      <Card>
        <Label>Topic</Label>
        <Button
          label={category}
          variant="secondary"
          onPress={() => {
            const index = AI_CATEGORIES.indexOf(category);
            setCategory(AI_CATEGORIES[(index + 1) % AI_CATEGORIES.length] as AiCategory);
          }}
        />
        <Label>Level</Label>
        <Button
          label={level}
          variant="secondary"
          onPress={() => {
            const index = AI_LEVELS.indexOf(level);
            setLevel(AI_LEVELS[(index + 1) % AI_LEVELS.length] as AiLevel);
          }}
        />
        <Button label="Generate questions" onPress={() => void start()} loading={busy} />
      </Card>

      {error ? <ErrorState message={error} /> : null}
      {loading ? <LoadingState message="Loading sessions..." /> : null}
      {!loading && sessions.length === 0 ? (
        <EmptyState message="No practice sessions yet. Generate a set of questions to begin." />
      ) : null}

      {sessions.map((session) => (
        <Card key={session.id}>
          <Label>{session.category}</Label>
          <Badge>{session.level}</Badge>
          <Label>{formatDate(session.createdAt)}</Label>
          {session.averageScore !== null ? (
            <Badge>{`Average ${session.averageScore}`}</Badge>
          ) : null}
          <Button label="Open session" variant="secondary" onPress={() => void open(session.id)} />
        </Card>
      ))}

      {active ? (
        <Card>
          <SectionTitle>Questions</SectionTitle>
          {active.questions.map((question) => {
            const feedback = active.answers.find((item) => item.questionId === question.id);
            return (
              <Card key={question.id}>
                <Label>{question.prompt}</Label>
                {feedback ? <Badge>{`Score ${feedback.score}`}</Badge> : null}
                {feedback ? <Label>{feedback.feedback}</Label> : null}
                <TextField
                  label="Your answer"
                  value={answers[question.id] ?? ""}
                  onChangeText={(value) =>
                    setAnswers((current) => ({ ...current, [question.id]: value }))
                  }
                  multiline
                />
                <Button
                  label="Submit answer"
                  onPress={() => void answer(question.id)}
                  disabled={!(answers[question.id] ?? "").trim()}
                  loading={busy}
                />
              </Card>
            );
          })}
        </Card>
      ) : null}
    </Screen>
  );
}
