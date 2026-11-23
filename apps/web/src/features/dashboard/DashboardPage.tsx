import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../auth/AuthProvider";
import {
  useDashboardQuery,
  useSaveJobMutation,
  useUnsaveJobMutation,
  type DashboardJob,
} from "../graphql/dashboard";

const actions = [
  {
    to: "/jobs",
    title: "Job search",
    description: "Filter real jobs by keyword, location, skills and work mode.",
    label: "Browse jobs",
  },
  {
    to: "/tracker",
    title: "Application tracker",
    description: "Review statuses, notes and scheduled interview dates.",
    label: "Open tracker",
  },
  {
    to: "/saved",
    title: "Saved jobs",
    description: "Return to the roles you saved while browsing.",
    label: "View saved jobs",
  },
  {
    to: "/resume",
    title: "Resume analysis",
    description: "Upload a PDF, review skills and follow the suggested improvements.",
    label: "Analyse resume",
  },
  {
    to: "/interview-prep",
    title: "Interview practice",
    description: "Generate questions, write answers and review simple feedback.",
    label: "Start practising",
  },
];

function formatSalary(job: DashboardJob): string {
  if (job.salaryMin == null && job.salaryMax == null) {
    return "Salary not listed";
  }
  const formatter = new Intl.NumberFormat("en-IN");
  if (job.salaryMin != null && job.salaryMax != null) {
    return `${formatter.format(job.salaryMin)} - ${formatter.format(job.salaryMax)}`;
  }
  return formatter.format(job.salaryMax ?? job.salaryMin ?? 0);
}

export function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error } = useDashboardQuery();
  const [saveJob, { loading: savingJob, error: saveError }] = useSaveJobMutation();
  const [unsaveJob, { loading: unsavingJob, error: unsaveError }] = useUnsaveJobMutation();
  const dashboard = data?.dashboard;
  const savedIds = new Set(dashboard?.savedJobs.map((job) => job.id) ?? []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome{user ? `, ${user.fullName}` : ""}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Your workspace is ready. Start from one of the actions below.
        </p>
        {user ? (
          <span className="mt-3 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {user.role.replace("_", " ")}
          </span>
        ) : null}
      </div>

      {user && !user.emailVerified ? (
        <ErrorState message="Your email is not verified yet. Verification keeps account recovery reliable." />
      ) : null}

      {loading ? <Spinner label="Loading dashboard" /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {saveError ? <ErrorState message={saveError.message} /> : null}
      {unsaveError ? <ErrorState message={unsaveError.message} /> : null}

      {dashboard ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Saved jobs" description="Roles you want to revisit">
              <p className="text-3xl font-bold">{dashboard.savedJobs.length}</p>
              <ul className="mt-2 space-y-1">
                {dashboard.savedJobs.slice(0, 3).map((job) => (
                  <li key={job.id} className="text-sm text-slate-600 dark:text-slate-400">
                    {job.title}
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="Applications" description="Roles you have applied to">
              <p className="text-3xl font-bold">{dashboard.applications.length}</p>
            </Card>
            <Card title="Interviews" description="Scheduled or completed conversations">
              <p className="text-3xl font-bold">{dashboard.interviews.length}</p>
            </Card>
          </div>

          <Card
            title="Your profile"
            description={`${dashboard.profile.headline ?? "Ready for the next role"} · ${dashboard.profile.yearsExperience} years experience`}
          >
            <div className="flex flex-wrap gap-2">
              {dashboard.profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </Card>

          <Card
            title="Recommended jobs"
            description="Fresh roles matched from the Java job service"
          >
            {dashboard.recommendedJobs.length === 0 ? (
              <EmptyState
                title="No recommended jobs"
                description="Check back after new jobs are published."
              />
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {dashboard.recommendedJobs.map((job) => (
                  <li
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-semibold">{job.title}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {job.companyName} · {job.location} · {formatSalary(job)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {(job.skills ?? []).join(" · ")}
                      </p>
                    </div>
                    {savedIds.has(job.id) ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          Saved
                        </span>
                        <Button
                          variant="secondary"
                          disabled={unsavingJob}
                          onClick={() =>
                            void unsaveJob({ variables: { id: job.id } }).catch(() => undefined)
                          }
                        >
                          Unsave
                        </Button>
                      </div>
                    ) : (
                      <Button
                        disabled={savingJob}
                        onClick={() =>
                          void saveJob({ variables: { id: job.id } }).catch(() => undefined)
                        }
                      >
                        Save
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Recent applications" description="Status from the Java tracker">
              {dashboard.applications.length === 0 ? (
                <EmptyState
                  title="No applications yet"
                  description="Apply to a job to start tracking."
                />
              ) : (
                <ul className="space-y-3">
                  {dashboard.applications.map((application) => (
                    <li
                      key={application.id}
                      className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <p className="font-medium">{application.jobTitle}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {application.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card title="Interviews" description="Dates and modes from the Java tracker">
              {dashboard.interviews.length === 0 ? (
                <EmptyState
                  title="No interviews yet"
                  description="Scheduled interviews appear here."
                />
              ) : (
                <ul className="space-y-3">
                  {dashboard.interviews.map((interview) => (
                    <li
                      key={interview.id}
                      className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <p className="font-medium">{interview.jobTitle}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {new Date(interview.scheduledAt).toLocaleString()} · {interview.mode} ·{" "}
                        {interview.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Card key={action.to} title={action.title} description={action.description}>
            <Link to={action.to}>
              <Button variant="secondary">{action.label}</Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
