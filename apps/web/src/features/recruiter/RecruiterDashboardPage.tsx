import { Link } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../auth/AuthProvider";
import { useRecruiterWorkspaceQuery } from "../graphql/workspace";

export function RecruiterDashboardPage() {
  const { user } = useAuth();
  const recruiterId = user?.id ?? "";
  const { data, loading, error } = useRecruiterWorkspaceQuery({ recruiterId });

  if (!user) {
    return <ErrorState message="Sign in as a recruiter to open this workspace." />;
  }

  const workspace = data?.recruiterWorkspace;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recruiter workspace</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Manage your postings, review applicants and schedule interviews.
        </p>
      </div>

      {loading ? <Spinner label="Loading recruiter workspace" /> : null}
      {error ? <ErrorState message={error.message} /> : null}

      {workspace ? (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card title="Postings" description="All your roles">
              <p className="text-3xl font-bold">{workspace.postings}</p>
            </Card>
            <Card title="Published" description="Visible to job seekers">
              <p className="text-3xl font-bold">{workspace.publishedPostings}</p>
            </Card>
            <Card title="Applicants" description="Across all postings">
              <p className="text-3xl font-bold">{workspace.applicants}</p>
            </Card>
            <Card title="Interviews" description="Scheduled and completed">
              <p className="text-3xl font-bold">{workspace.interviews}</p>
            </Card>
          </div>

          <Card title="Recent applicants" description="Newest applications to your jobs">
            {workspace.recentApplicants.length === 0 ? (
              <EmptyState
                title="No applicants yet"
                description="Publish a posting and candidates can start applying."
              />
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {workspace.recentApplicants.map((applicant) => (
                  <li
                    key={applicant.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">{applicant.jobTitle}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {applicant.seekerId} · {applicant.status}
                      </p>
                    </div>
                    <Link
                      to="/recruiter/applicants"
                      className="text-sm font-semibold text-indigo-600"
                    >
                      Review
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Postings" description="Create roles and change their status">
          <Link to="/recruiter/postings" className="text-sm font-semibold text-indigo-600">
            Manage postings
          </Link>
        </Card>
        <Card title="Applicants" description="Review resumes and update hiring stages">
          <Link to="/recruiter/applicants" className="text-sm font-semibold text-indigo-600">
            Review applicants
          </Link>
        </Card>
        <Card title="Interviews" description="Schedule and close interview rounds">
          <Link to="/recruiter/interviews" className="text-sm font-semibold text-indigo-600">
            Manage interviews
          </Link>
        </Card>
      </div>
    </div>
  );
}
