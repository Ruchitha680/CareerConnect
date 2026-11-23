import { Link } from "react-router-dom";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { JobCard } from "./JobCard";
import { useSavedJobs } from "./use-saved-jobs";

export function SavedJobsPage() {
  const saved = useSavedJobs();

  if (saved.loading) {
    return <Spinner label="Loading saved jobs" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved jobs</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Roles you saved are read from the Java service, so they stay available after a reload.
        </p>
      </div>

      {saved.error ? (
        <ErrorState message={saved.error} onRetry={() => void saved.reload()} />
      ) : null}

      {saved.savedJobs.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Save a role from search or job details and it will appear here."
        >
          <Link
            to="/jobs"
            className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Browse jobs
          </Link>
        </EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {saved.savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              saved
              onToggleSave={(jobId) => void saved.toggleSave(jobId)}
              saving={saved.loading}
            />
          ))}
        </div>
      )}
    </div>
  );
}
