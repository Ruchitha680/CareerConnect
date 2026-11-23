import { useLazyQuery } from "@apollo/client/react";
import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../auth/AuthProvider";
import {
  RESUME_ACCESS_QUERY,
  useApplicantsQuery,
  useUpdateApplicantStatusMutation,
  type ResumeAccess,
} from "../graphql/workspace";

function ResumeAccessControl({ applicationId }: { applicationId: string }) {
  const [loadResume, { data, loading }] = useLazyQuery<
    { resumeAccess: ResumeAccess },
    { applicationId: string }
  >(RESUME_ACCESS_QUERY);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        disabled={loading}
        onClick={() => void loadResume({ variables: { applicationId } })}
      >
        {loading ? "Opening…" : "View resume"}
      </Button>
      {data ? (
        <a
          href={data.resumeAccess.url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold text-indigo-600"
        >
          {data.resumeAccess.fileName} ({data.resumeAccess.expiresInSeconds}s)
        </a>
      ) : null}
    </div>
  );
}

export function ApplicantsPage() {
  const { user } = useAuth();
  const recruiterId = user?.id ?? "";
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const { data, loading, error, refetch } = useApplicantsQuery({
    recruiterId,
    jobId: jobId || null,
    status: status || null,
  });
  const [updateStatus, { error: updateError }] = useUpdateApplicantStatusMutation();

  if (!user) {
    return <ErrorState message="Sign in as a recruiter to review applicants." />;
  }

  async function changeStatus(id: string, nextStatus: string) {
    await updateStatus({ variables: { id, status: nextStatus } });
    await refetch();
  }

  const applicants = data?.applicants ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Applicants</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Review resumes and move candidates through the hiring pipeline.
        </p>
      </div>

      <Card title="Filter" description="Narrow the list by posting or application status">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="jobId" className="block text-sm font-medium">
              Job ID
            </label>
            <input
              id="jobId"
              value={jobId}
              onChange={(event) => setJobId(event.target.value)}
              placeholder="Optional job UUID"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="status" className="block text-sm font-medium">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">All statuses</option>
              <option value="APPLIED">APPLIED</option>
              <option value="ASSESSMENT">ASSESSMENT</option>
              <option value="INTERVIEW">INTERVIEW</option>
              <option value="SELECTED">SELECTED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
        </div>
      </Card>

      {loading ? <Spinner label="Loading applicants" /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {updateError ? <ErrorState message={updateError.message} /> : null}

      <Card title="Applications" description="Only applications to your postings are returned">
        {applicants.length === 0 ? (
          <EmptyState title="No applicants found" description="Try a different filter." />
        ) : (
          <ul className="space-y-3">
            {applicants.map((applicant) => (
              <li
                key={applicant.id}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{applicant.jobTitle}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Applicant {applicant.seekerId} · applied{" "}
                      {new Date(applicant.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <ResumeAccessControl applicationId={applicant.id} />
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  {applicant.coverLetter}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <label htmlFor={`status-${applicant.id}`} className="text-sm font-medium">
                    Stage
                  </label>
                  <select
                    id={`status-${applicant.id}`}
                    value={applicant.status}
                    onChange={(event) => void changeStatus(applicant.id, event.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="APPLIED">APPLIED</option>
                    <option value="ASSESSMENT">ASSESSMENT</option>
                    <option value="INTERVIEW">INTERVIEW</option>
                    <option value="SELECTED">SELECTED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
