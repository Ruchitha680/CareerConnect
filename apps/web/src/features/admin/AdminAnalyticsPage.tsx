import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useAdminAnalyticsQuery } from "../graphql/workspace";

export function AdminAnalyticsPage() {
  const { data, loading, error } = useAdminAnalyticsQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform analytics</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          A simple count-based overview from the Java job service.
        </p>
      </div>

      {loading ? <Spinner label="Loading analytics" /> : null}
      {error ? <ErrorState message={error.message} /> : null}

      {data ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Jobs" description="All postings">
              <p className="text-3xl font-bold">{data.adminAnalytics.jobs}</p>
            </Card>
            <Card title="Published jobs" description="Visible to seekers">
              <p className="text-3xl font-bold">{data.adminAnalytics.publishedJobs}</p>
            </Card>
            <Card title="Reported jobs" description="Awaiting moderation">
              <p className="text-3xl font-bold">{data.adminAnalytics.reportedJobs}</p>
            </Card>
            <Card title="Applications" description="Across the platform">
              <p className="text-3xl font-bold">{data.adminAnalytics.applications}</p>
            </Card>
            <Card title="Interviews" description="Scheduled and completed">
              <p className="text-3xl font-bold">{data.adminAnalytics.interviews}</p>
            </Card>
          </div>

          <Card title="Applications by stage" description="Counts from the jobs database">
            <ul className="space-y-2">
              {data.adminAnalytics.applicationsByStatus.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
                >
                  <span className="font-medium">{item.key}</span>
                  <span>{item.count}</span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}
    </div>
  );
}
