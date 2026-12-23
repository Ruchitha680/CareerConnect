import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field, TextareaField } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import type { Profile, ProfilePatch } from "../../types/profile";
import { useAuth } from "../auth/AuthProvider";
import { getProfile, updateProfile } from "./profile-api";

interface Draft {
  headline: string;
  summary: string;
  location: string;
  yearsExperience: string;
  desiredSalaryMin: string;
  desiredSalaryMax: string;
  skills: string;
  links: string;
}

function toDraft(profile: Profile): Draft {
  return {
    headline: profile.headline ?? "",
    summary: profile.summary ?? "",
    location: profile.location ?? "",
    yearsExperience: String(profile.yearsExperience ?? 0),
    desiredSalaryMin: profile.desiredSalaryMin == null ? "" : String(profile.desiredSalaryMin),
    desiredSalaryMax: profile.desiredSalaryMax == null ? "" : String(profile.desiredSalaryMax),
    skills: profile.skills.join(", "),
    links: Object.entries(profile.links)
      .map(([key, value]) => `${key}=${value}`)
      .join("\n"),
  };
}

function parseLinks(input: string): Record<string, string> {
  const links: Record<string, string> = {};
  for (const raw of input.split(/\n|,/)) {
    const line = raw.trim();
    if (!line) continue;
    const index = line.indexOf("=");
    if (index <= 0) {
      throw new Error("Each link must use key=value format.");
    }
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (!key || !value) {
      throw new Error("Each link must use key=value format.");
    }
    links[key] = value;
  }
  return links;
}

function toPatch(draft: Draft): ProfilePatch {
  const years = Number(draft.yearsExperience);
  if (!Number.isFinite(years) || years < 0) {
    throw new Error("Years of experience must be 0 or more.");
  }
  const min = draft.desiredSalaryMin ? Number(draft.desiredSalaryMin) : null;
  const max = draft.desiredSalaryMax ? Number(draft.desiredSalaryMax) : null;
  if (min != null && (!Number.isFinite(min) || min < 0)) {
    throw new Error("Minimum salary must be a valid number.");
  }
  if (max != null && (!Number.isFinite(max) || max < 0)) {
    throw new Error("Maximum salary must be a valid number.");
  }
  if (min != null && max != null && min > max) {
    throw new Error("Minimum salary cannot be greater than maximum salary.");
  }
  return {
    headline: draft.headline.trim() || null,
    summary: draft.summary.trim() || null,
    location: draft.location.trim() || null,
    yearsExperience: years,
    desiredSalaryMin: min,
    desiredSalaryMax: max,
    skills: draft.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    links: parseLinks(draft.links),
  };
}

export function ProfilePage() {
  const { accessToken, user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getProfile(user.id, accessToken);
      setProfile(result);
      setDraft(toDraft(result));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, user]);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || !user || !draft) return;
    setError(null);
    setSaving(true);
    try {
      const next = await updateProfile(user.id, toPatch(draft), accessToken);
      setProfile(next);
      setDraft(toDraft(next));
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Spinner label="Loading profile" />;
  }

  if (!profile || !draft) {
    return <ErrorState message={error ?? "Profile not available."} onRetry={() => void load()} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My profile</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Keep your details up to date so recommendations and applications reflect you.
        </p>
      </div>

      <Card
        title="Account"
        description={`${profile.email} · ${profile.role.replace("_", " ")} · Updated ${formatDateTime(profile.updatedAt)}`}
      >
        <p className="text-sm text-slate-700 dark:text-slate-200">{profile.fullName}</p>
      </Card>

      <Card title="Profile details" description="Saved to the Node API.">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            id="headline"
            label="Headline"
            value={draft.headline}
            onChange={(value) => update("headline", value)}
            placeholder="Backend developer"
          />
          <TextareaField
            id="summary"
            label="Summary"
            value={draft.summary}
            onChange={(value) => update("summary", value)}
            rows={4}
            placeholder="A short summary of your experience and goals."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="location"
              label="Location"
              value={draft.location}
              onChange={(value) => update("location", value)}
              placeholder="Bengaluru"
            />
            <Field
              id="yearsExperience"
              label="Years of experience"
              type="number"
              value={draft.yearsExperience}
              onChange={(value) => update("yearsExperience", value)}
            />
            <Field
              id="desiredSalaryMin"
              label="Desired salary min"
              type="number"
              value={draft.desiredSalaryMin}
              onChange={(value) => update("desiredSalaryMin", value)}
            />
            <Field
              id="desiredSalaryMax"
              label="Desired salary max"
              type="number"
              value={draft.desiredSalaryMax}
              onChange={(value) => update("desiredSalaryMax", value)}
            />
          </div>
          <Field
            id="skills"
            label="Skills"
            value={draft.skills}
            onChange={(value) => update("skills", value)}
            placeholder="Java, Spring Boot, SQL"
          />
          <TextareaField
            id="links"
            label="Links (one per line, key=value)"
            value={draft.links}
            onChange={(value) => update("links", value)}
            rows={3}
            placeholder={"github=https://github.com/you\nportfolio=https://you.dev"}
          />
          {error ? (
            <Alert tone="error" title="Profile not saved">
              <p>{error}</p>
            </Alert>
          ) : null}
          {saved ? (
            <Alert tone="success" title="Profile saved">
              <p>Your changes are up to date.</p>
            </Alert>
          ) : null}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
