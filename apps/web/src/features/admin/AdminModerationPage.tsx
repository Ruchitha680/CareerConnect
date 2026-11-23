import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useModerateJobMutation, useModeratedJobsQuery } from "../graphql/workspace";

export function AdminModerationPage() {
  const [status, setStatus] = useState("REPORTED");
  const { data, loading, error, refetch } = useModeratedJobsQuery(status);
  const [moderateJob, { error: moderateError }] = useModerateJobMutation();

  async function moderate(id: string, nextStatus: string) {
    await moderateJob({ variables: { id, status: nextStatus } });
    await refetch();
  }

  const jobs = data?.moderatedJobs ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin moderation</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review reported postings and decide whether to publish or close them.
        </p>
      </div>

      <Card title="Job status" description="Reported roles are shown by default">
        <select
          aria-label="Moderation status filter"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="REPORTED">REPORTED</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="CLOSED">CLOSED</option>
          <option value="DRAFT">DRAFT</option>
        </select>
      </Card>

      {loading ? <Spinner label="Loading moderation queue" /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {moderateError ? <ErrorState message={moderateError.message} /> : null}

      <Card title="Queue" description="Only admins can call the moderation mutation">
        {jobs.length === 0 ? (
          <EmptyState title="Queue is clear" description="No jobs have the selected status." />
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {job.companyName} · {job.location} · {job.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => void moderate(job.id, "PUBLISHED")}>
                    Publish
                  </Button>
                  <Button onClick={() => void moderate(job.id, "CLOSED")}>Close</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
