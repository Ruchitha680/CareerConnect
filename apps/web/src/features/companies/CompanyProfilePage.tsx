import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { errorMessage } from "../../lib/api";
import type { Company, Job } from "../../types/jobs";
import { useAuth } from "../auth/AuthProvider";
import { JobCard } from "../jobs/JobCard";
import { searchJobs } from "../jobs/jobs-api";
import { useSavedJobs } from "../jobs/use-saved-jobs";
import { getCompany } from "./company-api";

export function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken } = useAuth();
  const saved = useSavedJobs();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken || !id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [companyResult, jobsResult] = await Promise.all([
        getCompany(id, accessToken),
        searchJobs({ companyId: id, page: 0, size: 9 }, accessToken),
      ]);
      setCompany(companyResult);
      setJobs(jobsResult.content);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading || saved.loading) {
    return <Spinner label="Loading company" />;
  }

  if (error || !company) {
    return (
      <ErrorState message={error ?? "This company is not available."} onRetry={() => void load()} />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/jobs" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
          ← Back to jobs
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={`${company.name} logo`}
              className="h-16 w-16 rounded-xl object-cover"
            />
          ) : null}
          <div>
            <h1 className="text-2xl font-bold">{company.name}</h1>
            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {company.website}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <Card title="About the company">
        <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
          {company.description || "No company description yet."}
        </p>
      </Card>

      <div>
        <h2 className="text-lg font-semibold">Open roles</h2>
        {saved.error ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{saved.error}</p>
        ) : null}
        {jobs.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No open roles right now"
              description="This company has no published jobs at the moment."
            />
          </div>
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {jobs.map((job) => (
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
      </div>
    </div>
  );
}
