import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  WORK_MODES,
  type EmploymentType,
  type ExperienceLevel,
  type WorkMode,
} from "@careerconnect/shared-types";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Field } from "../../components/ui/Field";
import { Spinner } from "../../components/ui/Spinner";
import { humanize } from "../../lib/format";
import { errorMessage } from "../../lib/api";
import type { JobFilters, PagedJobs } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { JobCard } from "./JobCard";
import { searchJobs } from "./jobs-api";
import { useSavedJobs } from "./use-saved-jobs";

interface FilterDraft {
  query: string;
  location: string;
  workMode: WorkMode | "";
  employmentType: EmploymentType | "";
  experienceLevel: ExperienceLevel | "";
  minSalary: string;
  maxSalary: string;
  skills: string;
}

const initialDraft: FilterDraft = {
  query: "",
  location: "",
  workMode: "",
  employmentType: "",
  experienceLevel: "",
  minSalary: "",
  maxSalary: "",
  skills: "",
};

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-900";

function toFilters(draft: FilterDraft): JobFilters {
  return {
    query: draft.query.trim() || undefined,
    location: draft.location.trim() || undefined,
    workMode: draft.workMode || undefined,
    employmentType: draft.employmentType || undefined,
    experienceLevel: draft.experienceLevel || undefined,
    minSalary: draft.minSalary ? Number(draft.minSalary) : undefined,
    maxSalary: draft.maxSalary ? Number(draft.maxSalary) : undefined,
    skills: draft.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    page: 0,
    size: 9,
  };
}

function SelectFilter({
  id,
  label,
  value,
  options,
  onChange,
  allLabel,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  allLabel: string;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClass}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {humanize(option)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function JobsPage() {
  const { accessToken } = useAuth();
  const saved = useSavedJobs();
  const [draft, setDraft] = useState<FilterDraft>(initialDraft);
  const [filters, setFilters] = useState<JobFilters>({ page: 0, size: 9 });
  const [result, setResult] = useState<PagedJobs | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await searchJobs(filters, accessToken));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateDraft<K extends keyof FilterDraft>(key: K, value: FilterDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters(toFilters(draft));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Find your next role</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Search real jobs from the Java service, then save or apply without leaving the page.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2 lg:grid-cols-4"
      >
        <Field
          id="query"
          label="Job title or keyword"
          value={draft.query}
          onChange={(value) => updateDraft("query", value)}
          placeholder="Java developer"
        />
        <Field
          id="location"
          label="Location"
          value={draft.location}
          onChange={(value) => updateDraft("location", value)}
          placeholder="Bengaluru"
        />
        <SelectFilter
          id="workMode"
          label="Work mode"
          value={draft.workMode}
          options={WORK_MODES}
          allLabel="All work modes"
          onChange={(value) => updateDraft("workMode", value as WorkMode | "")}
        />
        <SelectFilter
          id="employmentType"
          label="Employment type"
          value={draft.employmentType}
          options={EMPLOYMENT_TYPES}
          allLabel="All employment types"
          onChange={(value) => updateDraft("employmentType", value as EmploymentType | "")}
        />
        <SelectFilter
          id="experienceLevel"
          label="Experience level"
          value={draft.experienceLevel}
          options={EXPERIENCE_LEVELS}
          allLabel="All experience levels"
          onChange={(value) => updateDraft("experienceLevel", value as ExperienceLevel | "")}
        />
        <Field
          id="minSalary"
          label="Minimum salary"
          type="number"
          value={draft.minSalary}
          onChange={(value) => updateDraft("minSalary", value)}
          placeholder="90000"
        />
        <Field
          id="maxSalary"
          label="Maximum salary"
          type="number"
          value={draft.maxSalary}
          onChange={(value) => updateDraft("maxSalary", value)}
          placeholder="130000"
        />
        <Field
          id="skills"
          label="Skills"
          value={draft.skills}
          onChange={(value) => updateDraft("skills", value)}
          placeholder="Java, Spring Boot"
        />
        <div className="flex items-end md:col-span-2 lg:col-span-4">
          <Button type="submit">Search jobs</Button>
        </div>
      </form>

      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {saved.error ? <p className="text-sm text-red-600 dark:text-red-400">{saved.error}</p> : null}
      {loading || saved.loading ? <Spinner label="Loading jobs" /> : null}

      {!loading && !saved.loading && result ? (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
            {result.totalElements} job{result.totalElements === 1 ? "" : "s"} found · page{" "}
            {result.page + 1} of {Math.max(result.totalPages, 1)}
          </p>
          {result.content.length === 0 ? (
            <EmptyState
              title="No jobs match these filters"
              description="Try removing a filter or searching with a broader keyword."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {result.content.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  saved={saved.savedIds.has(job.id)}
                  onToggleSave={(jobId) => void saved.toggleSave(jobId)}
                  saving={saved.loading}
                />
              ))}
            </div>
          )}
          <div className="flex justify-between gap-3">
            <Button
              variant="secondary"
              disabled={result.page === 0}
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: Math.max((current.page ?? 0) - 1, 0),
                }))
              }
            >
              Previous page
            </Button>
            <Button
              variant="secondary"
              disabled={result.last}
              onClick={() =>
                setFilters((current) => ({ ...current, page: (current.page ?? 0) + 1 }))
              }
            >
              Next page
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
