import { useCallback, useEffect, useState } from "react";
import * as DocumentPicker from "expo-document-picker";
import { Alert } from "react-native";
import type { ResumeAnalysis } from "../../src/types/ai";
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
  analyseResume,
  downloadResumeFile,
  listResumes,
} from "../../src/features/resume/resume-api";
import { errorMessage } from "../../src/lib/api";
import { formatDate } from "../../src/lib/format";

const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export default function ResumeScreen() {
  const { accessToken } = useAuth();
  const [analyses, setAnalyses] = useState<ResumeAnalysis[]>([]);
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
      setAnalyses(await listResumes(accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  async function pickAndAnalyse() {
    if (!accessToken) {
      return;
    }
    const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
    if (result.canceled || !result.assets[0]) {
      return;
    }
    const asset = result.assets[0];
    if ((asset.size ?? 0) > MAX_RESUME_BYTES) {
      setError("Resume must be 10 MB or smaller.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const analysis = await analyseResume(
        { uri: asset.uri, name: asset.name, type: asset.mimeType ?? "application/pdf" },
        {},
        accessToken,
      );
      setAnalyses((current) => [analysis, ...current]);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function download(id: string) {
    if (!accessToken) {
      return;
    }
    try {
      const uri = await downloadResumeFile(id, accessToken);
      Alert.alert("Resume ready", uri);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  return (
    <Screen>
      <Title>Resume analysis</Title>
      <Button label="Upload PDF resume" onPress={() => void pickAndAnalyse()} loading={busy} />
      {loading ? <LoadingState message="Loading analyses..." /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {!loading && analyses.length === 0 ? (
        <EmptyState message="Upload a PDF to see your skills, score and suggestions." />
      ) : null}

      {analyses.map((analysis) => (
        <Card key={analysis.id}>
          <Label>{analysis.fileName}</Label>
          <Badge>{`Score ${analysis.score}/100`}</Badge>
          <Label>{formatDate(analysis.createdAt)}</Label>
          <SectionTitle>Skills found</SectionTitle>
          <Label>{analysis.extractedSkills.join("  •  ") || "None detected"}</Label>
          <SectionTitle>Missing skills</SectionTitle>
          <Label>{analysis.missingSkills.join("  •  ") || "None"}</Label>
          <SectionTitle>Suggestions</SectionTitle>
          {analysis.suggestions.map((suggestion) => (
            <Label key={suggestion}>{suggestion}</Label>
          ))}
          <Button
            label="Download PDF"
            variant="secondary"
            onPress={() => void download(analysis.id)}
          />
        </Card>
      ))}
    </Screen>
  );
}
